import { LifetimeEnded, type Lifetime, type Store, type Timer } from 'earshot'
import { SUMMARY_CHARS, type Message, type Summarizer } from './messenger.ts'

export const FOLD_CHARS = 6_000
export const MESSAGE_CHARS = 400
export const FOLD_GAP_MS = 60_000
export const FOLD_RETRY_MS = 5 * 60_000
export const SUMMARIES_KEPT = 255
export const SUMMARIES_ON_KEY = 'chat-summaries-on'
export const summariesKey = (owner: string): string => `chat-summaries:${owner}`

interface Entry {
  about: string
  at: number
}

const said = (message: Message) => `${message.mine ? 'Me' : message.from}: ${message.text.trim().slice(0, MESSAGE_CHARS)}`

export function newText(messages: readonly Message[], after: number): { more: string; at: number } | null {
  const fresh = messages
    .filter(message => !message.fleeting && message.text.trim() && message.at > after)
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
  return { more: lines.join('\n'), at: fresh[fresh.length - 1].at }
}

export class ChatSummaries {
  readonly #life: Lifetime
  readonly #store: Store
  readonly #summarizer: Summarizer
  readonly #key: string
  readonly #now: () => number
  readonly #listeners = new Set<() => void>()
  readonly #nextAt = new Map<string, number>()
  readonly #waiting = new Map<string, readonly Message[]>()
  #entries = new Map<string, Entry>()
  #on = false
  #ready = false
  #folding: { chat: string; life: Lifetime } | null = null
  #timer: Timer | null = null

  constructor(life: Lifetime, store: Store, summarizer: Summarizer, owner: string, now: () => number = Date.now) {
    this.#life = life
    this.#store = store
    this.#summarizer = summarizer
    this.#key = summariesKey(owner)
    this.#now = now
  }

  get on(): boolean {
    return this.#on
  }

  onChange(told: () => void): () => void {
    this.#listeners.add(told)
    return () => void this.#listeners.delete(told)
  }

  async start(): Promise<void> {
    const life = this.#life
    const [on, saved] = await life.guard(
      Promise.all([this.#store.get(SUMMARIES_ON_KEY).catch(() => null), this.#store.get(this.#key).catch(() => null)]),
    )
    this.#on = on === 'on'
    this.#entries = this.#on ? parse(saved) : new Map()
    this.#ready = true
    this.#tell()
  }

  async turn(on: boolean): Promise<void> {
    const life = this.#life
    if (!this.#ready || on === this.#on) return
    this.#on = on
    if (!on) this.#drop()
    this.#tell()
    await life.guard<unknown>(
      on ? this.#store.set(SUMMARIES_ON_KEY, 'on') : Promise.all([this.#store.remove(SUMMARIES_ON_KEY), this.#store.remove(this.#key)]),
    )
  }

  about(chat: string): string {
    return this.#on ? (this.#entries.get(chat)?.about ?? '') : ''
  }

  see(chat: string, messages: readonly Message[]): void {
    if (!this.#on || !this.#ready || this.#life.ended) return
    const seen = new Map([...(this.#waiting.get(chat) ?? []), ...messages].map(message => [message.id, message]))
    this.#waiting.set(chat, [...seen.values()])
    this.#next()
  }

  only(chats: ReadonlySet<string>): void {
    if (!this.#on || !this.#ready || this.#life.ended) return
    for (const chat of [...this.#waiting.keys()]) if (!chats.has(chat)) this.#waiting.delete(chat)
    if (this.#folding && !chats.has(this.#folding.chat)) this.#folding.life.end()
    const gone = [...this.#entries.keys()].filter(chat => !chats.has(chat))
    if (!gone.length) return
    for (const chat of gone) this.#entries.delete(chat)
    void this.#save().catch(() => {})
  }

  #save(): Promise<void> {
    return this.#life.guard(this.#store.set(this.#key, JSON.stringify([...this.#entries])))
  }

  #drop(): void {
    this.#folding?.life.end()
    this.#folding = null
    this.#timer?.cancel()
    this.#timer = null
    this.#entries.clear()
    this.#waiting.clear()
    this.#nextAt.clear()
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
      const fresh = newText(messages, entry?.at ?? 0)
      if (!fresh) continue
      void this.#fold(chat, entry?.about ?? '', fresh)
      return
    }
    this.#timer?.cancel()
    this.#timer = soonest === Infinity ? null : this.#life.timeout(() => this.#next(), soonest - this.#now())
  }

  async #fold(chat: string, about: string, fresh: { more: string; at: number }): Promise<void> {
    const life = this.#life.child()
    const folding = (this.#folding = { chat, life })
    try {
      const next = (await life.guard(this.#summarizer.summarize(about, fresh.more, life.signal))).slice(0, SUMMARY_CHARS)
      this.#entries.delete(chat)
      this.#entries.set(chat, { about: next, at: fresh.at })
      for (const oldest of this.#entries.keys()) {
        if (this.#entries.size <= SUMMARIES_KEPT) break
        this.#entries.delete(oldest)
      }
      this.#nextAt.set(chat, this.#now() + FOLD_GAP_MS)
      await life.guard(this.#save())
    } catch (error) {
      if (!(error instanceof LifetimeEnded)) this.#nextAt.set(chat, this.#now() + FOLD_RETRY_MS)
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

function parse(saved: string | null): Map<string, Entry> {
  const entries = new Map<string, Entry>()
  try {
    const rows: unknown = JSON.parse(saved ?? '[]')
    if (!Array.isArray(rows)) return entries
    for (const row of rows) {
      const [chat, entry] = Array.isArray(row) ? (row as [unknown, Partial<Entry> | null]) : []
      if (typeof chat === 'string' && typeof entry?.about === 'string' && typeof entry.at === 'number')
        entries.set(chat, { about: entry.about.slice(0, SUMMARY_CHARS), at: entry.at })
    }
  } catch {
    return new Map()
  }
  return entries
}
