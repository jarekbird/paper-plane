import { LifetimeEnded, type Lifetime, type Store } from 'earshot'
import type { Chat, Folder, Messenger } from './messenger.ts'
import { troubleWords } from './trouble.ts'

export class Inbox {
  readonly #life: Lifetime
  readonly #messenger: Messenger
  readonly #store: Store
  readonly #key: string
  readonly #listeners = new Set<() => void>()
  #chats: Chat[] = []
  #folders: Folder[] = []
  #picks: string[] | null = null
  #loading: Promise<void> | null = null
  #again = false
  #problem: string | null = null
  #loaded = false

  constructor(life: Lifetime, messenger: Messenger, store: Store, owner = 'sample') {
    this.#life = life
    this.#messenger = messenger
    this.#store = store
    this.#key = `picks:${owner}`
    life.own(messenger.onChange(() => void this.refresh()))
  }

  get fresh(): boolean {
    return this.#picks === null
  }

  get problem(): string | null {
    return this.#problem
  }

  get empty(): 'loading' | 'none' | 'unpicked' {
    if (!this.#loaded) return 'loading'
    return this.#chats.length ? 'unpicked' : 'none'
  }

  all(): readonly Chat[] {
    return this.#chats
  }

  picks(): readonly string[] {
    return (this.#picks ?? []).filter(pick => pick !== GONE)
  }

  picked(): Chat[] {
    const picks = this.picks()
    return ordered(this.#chats.filter(chat => picks.includes(chat.id) || chat.folders.some(folder => picks.includes(folderPick(folder)))))
  }

  shown(): Chat[] {
    return this.#picks?.length ? this.picked() : ordered(this.#chats)
  }

  folders(): { folder: Folder; chats: number }[] {
    return this.#folders.map(folder => ({
      folder,
      chats: this.#chats.filter(chat => chat.folders.some(one => folderPick(one) === folderPick(folder))).length,
    }))
  }

  chat(id: string): Chat | undefined {
    return this.#chats.find(chat => chat.id === id)
  }

  onChange(told: () => void): () => void {
    this.#listeners.add(told)
    return () => void this.#listeners.delete(told)
  }

  async start(): Promise<void> {
    const saved = await this.#store.get(this.#key).catch(() => null)
    this.#picks = saved === null ? null : parsePicks(saved)
    await this.refresh()
  }

  async pick(ids: readonly string[]): Promise<void> {
    this.#picks = [...ids]
    this.#tell()
    await this.#store.set(this.#key, JSON.stringify(this.#picks))
  }

  refresh(): Promise<void> {
    if (this.#life.ended) return Promise.resolve()
    if (this.#loading) {
      this.#again = true
      return this.#loading
    }
    this.#loading = this.#load().finally(() => {
      this.#loading = null
      if (!this.#again) return
      this.#again = false
      void this.refresh()
    })
    return this.#loading
  }

  async #load(): Promise<void> {
    try {
      const [chats, folders] = await this.#life.guard(Promise.all([this.#messenger.chats(), this.#messenger.folders()]))
      this.#chats = chats
      this.#folders = folders
      this.#problem = null
      this.#loaded = true
    } catch (error) {
      if (error instanceof LifetimeEnded) return
      this.#problem = troubleWords(error, 'Telegram is not answering')
      this.#tell()
      return
    }
    const picks = this.#picks ?? []
    const kept = picks.filter(pick => !pick.startsWith(FOLDER) || this.#folders.some(folder => folderPick(folder) === pick))
    if (kept.length !== picks.length) {
      this.#picks = kept.length ? kept : [GONE]
      void this.#store.set(this.#key, JSON.stringify(this.#picks)).catch(() => {})
    }
    this.#tell()
  }

  #tell(): void {
    for (const listener of [...this.#listeners]) listener()
  }
}

export const hasNew = (chat: Chat): boolean => chat.unread > 0 || chat.mentions > 0

const newestFirst = (chats: readonly Chat[]) => chats.toSorted((one, other) => (other.last?.at ?? 0) - (one.last?.at ?? 0))
const ordered = (chats: readonly Chat[]) => [...newestFirst(chats.filter(hasNew)), ...newestFirst(chats.filter(chat => !hasNew(chat)))]

const GONE = 'gone:'

const FOLDER = 'folder:'

export const folderPick = (folder: Folder): string => `${FOLDER}${folder.id}:${folder.title}`

function parsePicks(saved: string): string[] {
  try {
    const parsed: unknown = JSON.parse(saved)
    return Array.isArray(parsed) ? parsed.filter(id => typeof id === 'string') : []
  } catch {
    return []
  }
}
