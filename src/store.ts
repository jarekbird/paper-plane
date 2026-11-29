import { createStore, evenPlace, webPlace, type EvenStorage, type Place, type Store } from 'earshot'

const SESSION_KEY = 'telegram-session'
const GOOGLE_KEY = 'google-sign-in'
const SUMMARIES_KEY = 'chat-summaries'

export interface Kept {
  load(): Promise<string | null>
  save(kept: string | null): Promise<void>
}

export interface AppStore {
  store: Store
  sessions: Kept
  google: Kept
  summaries: Kept
}

export function storeOver(places: readonly Place[]): AppStore {
  const store = createStore([...places])
  const each = places.map(place => createStore([place]))
  const kept = (key: string, everyCopy = false): Kept => {
    let line: Promise<unknown> = Promise.resolve()
    const inLine = <T>(work: () => Promise<T>): Promise<T> => {
      const done = line.then(work)
      line = done.catch(() => {})
      return done
    }
    const readEvery = async () => {
      const copies = await Promise.all(places.map(place => place.read(key)))
      const asRead = places.map((place, at): Place => ({ read: async () => copies[at], write: (to, text) => place.write(to, text) }))
      const newest = await createStore(asRead).get(key)
      if (newest !== null) return newest
      const left = await Promise.all(asRead.map(place => createStore([place]).get(key)))
      if (left.some(copy => copy !== null)) throw new Error('A deleted entry is still in one place')
      return null
    }
    const write = async (value: string | null) => {
      if (value !== null) return store.set(key, value)
      const removals = await Promise.allSettled(each.map(one => one.remove(key)))
      for (const removal of removals) if (removal.status === 'rejected') throw removal.reason
    }
    return {
      load: () => (everyCopy ? inLine(readEvery) : store.get(key)),
      save: value => inLine(() => write(value)),
    }
  }
  return { store, sessions: kept(SESSION_KEY), google: kept(GOOGLE_KEY), summaries: kept(SUMMARIES_KEY, true) }
}

export const appStore = (bridge: EvenStorage): AppStore => storeOver([evenPlace(bridge), webPlace()])
