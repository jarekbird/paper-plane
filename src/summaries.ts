import { LifetimeEnded, type Lifetime, type Timer } from 'earshot'
import { MOST_DRAFTS, SUMMARY_CHARS, type Drafter, type Message, type Summarizer } from './messenger.ts'
import type { Kept } from './store.ts'

export const FOLD_CHARS = 6_000
export const MESSAGE_CHARS = 400
export const FOLD_GAP_MS = 60_000
export const FOLD_RETRY_MS = 5 * 60_000
export const SUMMARIES_KEPT = 255
export const ECHO_WORDS = 3
export const NOT_DELETED = 'Could not delete the summaries from this phone. Try again.'
const UNREAD = ''

interface Read {
  at: number
  ids: readonly string[]
}

interface Entry extends Read {
  about: string
}

interface Saved {
  owner: string
  entries: [string, Entry][]
}

const said = (message: Message) => `${message.mine ? 'Me' : message.from}: ${message.text.trim().slice(0, MESSAGE_CHARS)}`

export function newText(messages: readonly Message[], read: Read = { at: 0, ids: [] }): ({ more: string } & Read) | null {
  const fresh = messages
    .filter(message => !message.fleeting && message.text.trim() !== '')
    .filter(message => message.at > read.at || (message.at === read.at && !read.ids.includes(message.id)))
    .sort((one, other) => one.at - other.at)
  if (!fresh.length) return null
  const lines: string[] = []
  let length = 0
  for (const message of fresh.toReversed()) {
    const line = said(message)
    if (lines.length && length + line.length > FOLD_CHARS) break
    lines.unshift(line)
    length += line.length
  }
  const at = fresh[fresh.length - 1].at
  const newest = fresh.filter(message => message.at === at).map(message => message.id)
  return { more: lines.join('\n'), at, ids: at === read.at ? [...read.ids, ...newest] : newest }
}

const merged = (one: readonly Message[], other: readonly Message[]): Message[] => [
  ...new Map([...one, ...other].map(message => [message.id, message])).values(),
]

export class ChatSummaries {
  readonly #life: Lifetime
  readonly #kept: Kept
  readonly #summarizer: Summarizer
  readonly #owner: string
  readonly #now: () => number
  readonly #listeners = new Set<() => void>()
  readonly #nextAt = new Map<string, number>()
  readonly #waiting = new Map<string, Message[]>()
  #entries = new Map<string, Entry>()
  #allowed: ReadonlySet<string> = new Set()
  #on = false
  #ready = false
  #problem: string | null = null
  #folding: { chat: string; life: Lifetime } | null = null
  #timer: Timer | null = null
  #forgetting: Promise<boolean> | null = null
  #wanted = false
  readonly #drafter: Drafter | null
  readonly #drafts = new Map<string, { message: string; text: string; texts: readonly string[] }>()
  #drafting: { chat: string; message: string; text: string; life: Lifetime } | null = null

  constructor(
    life: Lifetime,
    kept: Kept,
    summarizer: Summarizer,
    owner: string,
    now: () => number = Date.now,
    drafter: Drafter | null = null,
  ) {
    this.#drafter = drafter
    this.#life = life
    this.#kept = kept
    this.#summarizer = summarizer
    this.#owner = owner
    this.#now = now
  }

  get on(): boolean {
    return this.#on
  }

  get ready(): boolean {
    return this.#ready
  }

  get problem(): string | null {
    return this.#problem
  }

  onChange(told: () => void): () => void {
    this.#listeners.add(told)
    return () => void this.#listeners.delete(told)
  }

  async start(): Promise<void> {
    const life = this.#life
    const raw = await life.guard(this.#kept.load().catch(() => UNREAD))
    const saved = parse(raw)
    if (saved?.owner === this.#owner) {
      this.#entries = new Map(saved.entries)
      this.#on = true
    } else if (raw !== null) {
      const gone = await life.guard(this.#forget())
      this.#on = gone && saved !== null
      if (this.#on) await life.guard(this.#save().catch(() => {}))
    }
    this.#wanted = this.#on
    this.#ready = true
    this.#tell()
  }

  async turn(on: boolean): Promise<void> {
    const life = this.#life
    if (!this.#ready) return
    this.#wanted = on
    if (on) {
      if (this.#forgetting) await life.guard(this.#forgetting.catch(() => false))
      if (!this.#wanted || this.#on || this.#problem !== null) return
      this.#on = true
      this.#tell()
      await life.guard(this.#save())
      return
    }
    if (!this.#on && this.#problem === null) return
    this.#on = false
    this.#drop()
    this.#tell()
    await life.guard(this.#forget())
  }

  about(chat: string): string {
    return this.#on ? (this.#entries.get(chat)?.about ?? '') : ''
  }

  replies(chat: string, message: Message | undefined): readonly string[] {
    const made = this.#on && message ? this.#drafts.get(chat) : undefined
    return made && message && made.message === message.id && made.text === message.text ? made.texts : []
  }

  suggest(chat: string, message: Message | undefined): void {
    const drafter = this.#drafter
    if (!drafter || !message || message.mine || message.fleeting || !message.text.trim()) return
    if (!this.#on || !this.#ready || this.#life.ended || !this.#allowed.has(chat)) return
    const same = (made: { message: string; text: string } | null | undefined) => made?.message === message.id && made.text === message.text
    if (same(this.#drafts.get(chat)) || (this.#drafting?.chat === chat && same(this.#drafting))) return
    this.#drafting?.life.end()
    void this.#draft(drafter, chat, message)
  }

  async #draft(drafter: Drafter, chat: string, message: Message): Promise<void> {
    const life = this.#life.child()
    const drafting = (this.#drafting = { chat, message: message.id, text: message.text, life })
    let texts: readonly string[]
    try {
      texts = await life.guard(drafter.draft(message.text.slice(0, MESSAGE_CHARS), life.signal))
    } catch {
      texts = []
    }
    const wanted = !life.ended && this.#on && this.#allowed.has(chat)
    life.end()
    if (this.#drafting === drafting) this.#drafting = null
    const own = texts.filter(text => !echoes(message.text, text)).slice(0, MOST_DRAFTS)
    if (!own.length || !wanted) return
    this.#drafts.clear()
    this.#drafts.set(chat, { message: message.id, text: message.text, texts: own })
    this.#tell()
  }

  allow(chats: ReadonlySet<string>): void {
    this.#allowed = chats
    if (!this.#on || !this.#ready || this.#life.ended) return
    if (this.#drafting && !chats.has(this.#drafting.chat)) this.#drafting.life.end()
    const drafted = [...this.#drafts.keys()].filter(chat => !chats.has(chat))
    for (const chat of drafted) this.#drafts.delete(chat)
    if (drafted.length) this.#tell()
    for (const chat of [...this.#waiting.keys()]) if (!chats.has(chat)) this.#waiting.delete(chat)
    if (this.#folding && !chats.has(this.#folding.chat)) this.#folding.life.end()
    const gone = [...this.#entries.keys()].filter(chat => !chats.has(chat))
    if (!gone.length) return
    for (const chat of gone) this.#entries.delete(chat)
    void this.#save().catch(() => {})
  }

  see(chat: string, messages: readonly Message[]): void {
    if (!this.#on || !this.#ready || this.#life.ended || !this.#allowed.has(chat)) return
    this.#waiting.set(chat, merged(this.#waiting.get(chat) ?? [], messages))
    this.#next()
  }

  #forget(): Promise<boolean> {
    const forgetting: Promise<boolean> = this.#delete().finally(() => {
      if (this.#forgetting === forgetting) this.#forgetting = null
    })
    this.#forgetting = forgetting
    return forgetting
  }

  async #delete(): Promise<boolean> {
    try {
      await this.#life.guard(this.#kept.save(null))
      this.#problem = null
    } catch (error) {
      if (error instanceof LifetimeEnded) throw error
      this.#problem = NOT_DELETED
    }
    this.#tell()
    return this.#problem === null
  }

  #save(): Promise<void> {
    const saved: Saved = { owner: this.#owner, entries: [...this.#entries] }
    return this.#life.guard(this.#kept.save(JSON.stringify(saved)))
  }

  #drop(): void {
    this.#folding?.life.end()
    this.#folding = null
    this.#timer?.cancel()
    this.#timer = null
    this.#entries.clear()
    this.#waiting.clear()
    this.#nextAt.clear()
    this.#drafting?.life.end()
    this.#drafting = null
    this.#drafts.clear()
  }

  #next(): void {
    if (this.#folding || !this.#on || this.#life.ended) return
    let soonest = Infinity
    for (const [chat, messages] of this.#waiting) {
      const due = this.#nextAt.get(chat) ?? 0
      if (this.#now() < due) {
        soonest = Math.min(soonest, due)
        continue
      }
      this.#waiting.delete(chat)
      const entry = this.#entries.get(chat)
      const fresh = newText(messages, entry)
      if (!fresh) continue
      void this.#fold(chat, entry?.about ?? '', fresh, messages)
      return
    }
    this.#timer?.cancel()
    this.#timer = soonest === Infinity ? null : this.#life.timeout(() => this.#next(), soonest - this.#now())
  }

  async #fold(chat: string, about: string, fresh: { more: string } & Read, messages: readonly Message[]): Promise<void> {
    const life = this.#life.child()
    const folding = (this.#folding = { chat, life })
    try {
      const next = (await life.guard(this.#summarizer.summarize(about, fresh.more, life.signal))).slice(0, SUMMARY_CHARS)
      this.#entries.delete(chat)
      this.#entries.set(chat, { about: next, at: fresh.at, ids: fresh.ids })
      for (const oldest of this.#entries.keys()) {
        if (this.#entries.size <= SUMMARIES_KEPT) break
        this.#entries.delete(oldest)
      }
      this.#nextAt.set(chat, this.#now() + FOLD_GAP_MS)
      await life.guard(this.#save())
      this.#tell()
    } catch (error) {
      if (!(error instanceof LifetimeEnded) && this.#on && this.#allowed.has(chat)) {
        this.#nextAt.set(chat, this.#now() + FOLD_RETRY_MS)
        this.#waiting.set(chat, merged(messages, this.#waiting.get(chat) ?? []))
      }
    } finally {
      life.end()
      if (this.#folding === folding) {
        this.#folding = null
        this.#next()
      }
    }
  }

  #tell(): void {
    for (const listener of [...this.#listeners]) listener()
  }
}

const words = (text: string) => text.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? []

export function echoes(message: string, draft: string): boolean {
  const said = words(draft)
  return said.length >= ECHO_WORDS && ` ${words(message).join(' ')} `.includes(` ${said.join(' ')} `)
}

function parse(raw: string | null): Saved | null {
  try {
    const saved = JSON.parse(raw ?? 'null') as Partial<Saved> | null
    if (typeof saved?.owner !== 'string' || !Array.isArray(saved.entries)) return null
    const entries: [string, Entry][] = []
    for (const row of saved.entries as unknown[]) {
      const [chat, entry] = Array.isArray(row) ? (row as [unknown, Partial<Entry> | null]) : []
      if (typeof chat !== 'string' || typeof entry?.about !== 'string' || typeof entry.at !== 'number') continue
      const ids = Array.isArray(entry.ids) ? entry.ids.filter(id => typeof id === 'string') : []
      entries.push([chat, { about: entry.about.slice(0, SUMMARY_CHARS), at: entry.at, ids }])
    }
    return { owner: saved.owner, entries }
  } catch {
    return null
  }
}
