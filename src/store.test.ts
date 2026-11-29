import { createStore, memoryPlace, type Place } from 'earshot'
import { describe, expect, it } from 'vitest'
import { storeOver } from './store.ts'

function failing(place: Place) {
  const state = { writes: true, reads: true }
  const guarded: Place = {
    read: key => (state.reads ? place.read(key) : Promise.reject(new Error('unreadable'))),
    write: (key, value) => (state.writes ? place.write(key, value) : Promise.reject(new Error('unwritable'))),
  }
  return { place: guarded, state }
}

describe('where the sign-in is kept on the phone', () => {
  it('is kept in both places, and read back', async () => {
    const { sessions } = storeOver([memoryPlace(), memoryPlace()])
    await sessions.save('session-1')
    expect(await sessions.load()).toBe('session-1')
  })

  it('S1: counts chat summaries as deleted only when every copy is gone, as it does a sign-in', async () => {
    const even = failing(memoryPlace())
    const web = failing(memoryPlace())
    const { summaries } = storeOver([even.place, web.place])
    await summaries.save('{"owner":"telegram:1","entries":[]}')
    even.state.writes = false
    await expect(summaries.save(null)).rejects.toThrow()
    even.state.writes = true
    await summaries.save(null)
    expect(await createStore([even.place]).get('chat-summaries')).toBeNull()
    expect(await createStore([web.place]).get('chat-summaries')).toBeNull()
  })

  it('S1: does not read chat summaries as absent while one copy cannot be read, though a sign-in is still read from the copy that answers', async () => {
    const even = failing(memoryPlace())
    const { summaries, sessions } = storeOver([even.place, memoryPlace()])
    await createStore([even.place]).set('chat-summaries', '{"owner":"telegram:1","entries":[]}')
    await sessions.save('session-1')
    even.state.reads = false
    await expect(summaries.load()).rejects.toThrow()
    expect(await sessions.load()).toBe('session-1')
  })

  it('S1: takes chat summaries from the very reads that showed every copy readable, so a copy that fails a moment later cannot make them look absent', async () => {
    const old = memoryPlace()
    await createStore([old]).set('chat-summaries', '{"owner":"telegram:1","entries":[]}')
    let reads = 0
    const once: Place = {
      read: key => (reads++ ? Promise.reject(new Error('unreadable')) : old.read(key)),
      write: () => Promise.reject(new Error('unwritable')),
    }
    const { summaries } = storeOver([once, memoryPlace()])
    expect(await summaries.load()).toBe('{"owner":"telegram:1","entries":[]}')
    expect(reads).toBe(1)
    await expect(summaries.load()).rejects.toThrow()
  })

  it('S1: reads chat summaries only after the writes before it are done, so a write still on its way is seen and can be deleted, not missed', async () => {
    const even = memoryPlace()
    let release = () => {}
    const slow: Place = {
      read: key => even.read(key),
      write: async (key, value) => {
        await new Promise<void>(resolve => (release = resolve))
        return even.write(key, value)
      },
    }
    const { summaries } = storeOver([slow, memoryPlace()])
    const writing = summaries.save('{"owner":"telegram:1","entries":[]}')
    const reading = summaries.load()
    await new Promise(resolve => setTimeout(resolve, 0))
    release()
    await writing
    expect(await reading).toBe('{"owner":"telegram:1","entries":[]}')
  })

  it('S1: does not read chat summaries as deleted at the next launch while one copy that could not be deleted still holds them', async () => {
    const even = failing(memoryPlace())
    const web = memoryPlace()
    const first = storeOver([even.place, web])
    await first.summaries.save('{"owner":"telegram:1","entries":[]}')
    even.state.writes = false
    await expect(first.summaries.save(null)).rejects.toThrow()
    const next = storeOver([even.place, web])
    await expect(next.summaries.load()).rejects.toThrow()
    even.state.writes = true
    await next.summaries.save(null)
    expect(await storeOver([even.place, web]).summaries.load()).toBeNull()
  })

  it('S1: runs a write and a deletion of one entry one after the other, so a write still on its way cannot bring back what was deleted after it', async () => {
    const even = memoryPlace()
    let holding = false
    let release = () => {}
    const slow: Place = {
      read: key => even.read(key),
      write: async (key, value) => {
        if (holding) await new Promise<void>(resolve => (release = resolve))
        return even.write(key, value)
      },
    }
    const { summaries } = storeOver([slow, memoryPlace()])
    holding = true
    const writing = summaries.save('{"owner":"telegram:1","entries":[["anna",{"about":"Lunch.","at":1,"ids":[]}]]}')
    const deleting = summaries.save(null)
    await new Promise(resolve => setTimeout(resolve, 0))
    holding = false
    release()
    await writing
    await deleting
    expect(await summaries.load()).toBeNull()
    expect(await createStore([slow]).get('chat-summaries')).toBeNull()
  })

  it('S5: counts as removed only when every copy is gone, so no copy can bring a sign-in back', async () => {
    const even = failing(memoryPlace())
    const web = failing(memoryPlace())
    const { sessions } = storeOver([even.place, web.place])
    await sessions.save('session-1')
    even.state.writes = false
    await expect(sessions.save(null)).rejects.toThrow()
    even.state.writes = true
    web.state.reads = false
    expect(await createStore([even.place]).get('telegram-session')).toBe('session-1')
    web.state.reads = true
    await sessions.save(null)
    expect(await createStore([even.place]).get('telegram-session')).toBeNull()
    expect(await createStore([web.place]).get('telegram-session')).toBeNull()
  })

  it('S3: is done removing only when every copy has answered, so a slow removal cannot land after a newer sign-in was kept', async () => {
    const even = memoryPlace()
    let release = () => {}
    let holding = false
    const slow: Place = {
      read: key => even.read(key),
      write: async (key, value) => {
        if (holding) await new Promise<void>(resolve => (release = resolve))
        return even.write(key, value)
      },
    }
    const web = failing(memoryPlace())
    const { sessions } = storeOver([slow, web.place])
    await sessions.save('session-1')
    holding = true
    web.state.writes = false
    let settled = false
    const removing = sessions.save(null).then(
      () => (settled = true),
      () => (settled = true),
    )
    await new Promise(resolve => setTimeout(resolve, 0))
    expect(settled).toBe(false)
    release()
    await removing
    expect(settled).toBe(true)
    expect(await createStore([slow]).get('telegram-session')).toBeNull()
  })

  it('S3: keeps the Google sign-in the same way, apart from the Telegram one, and removes it from every copy', async () => {
    const even = memoryPlace()
    const web = memoryPlace()
    const { google, sessions } = storeOver([even, web])
    await sessions.save('session-1')
    await google.save('google-1')
    expect(await google.load()).toBe('google-1')
    await google.save(null)
    expect(await google.load()).toBeNull()
    expect(await createStore([even]).get('google-sign-in')).toBeNull()
    expect(await createStore([web]).get('google-sign-in')).toBeNull()
    expect(await sessions.load()).toBe('session-1')
  })
})
