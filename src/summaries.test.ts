import { Lifetime, type Store } from 'earshot'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { SUMMARY_CHARS, type Message, type Summarizer } from './messenger.ts'
import {
  ChatSummaries,
  FOLD_CHARS,
  FOLD_GAP_MS,
  FOLD_RETRY_MS,
  newText,
  SUMMARIES_KEPT,
  SUMMARIES_ON_KEY,
  summariesKey,
} from './summaries.ts'

const memory = (start: Record<string, string> = {}): Store & { data: Map<string, string> } => {
  const data = new Map(Object.entries(start))
  return { data, get: async k => data.get(k) ?? null, set: async (k, v) => void data.set(k, v), remove: async k => void data.delete(k) }
}
const KEY = summariesKey('telegram:1')
const ON = { [SUMMARIES_ON_KEY]: 'on' }
let clock = 0
const said = (from: string, text: string, mine = false): Message => ({
  id: `m${clock}`,
  chat: 'c',
  from,
  text,
  at: 1_700_000_000_000 + clock++ * 1_000,
  mine,
  liked: false,
})
const flush = () => vi.advanceTimersByTimeAsync(0)
type Fold = Summarizer['summarize']
const joining: Fold = async (about, more) => `${about}|${more}`.slice(-SUMMARY_CHARS)

beforeEach(() => {
  vi.useFakeTimers({ now: new Date('2026-11-28T10:00:00Z') })
  clock = 0
})
afterEach(() => vi.useRealTimers())

async function setup(store = memory(ON), fold: Fold = joining, owner = 'telegram:1') {
  const life = new Lifetime()
  const summarize = vi.fn(fold)
  const summaries = new ChatSummaries(life, store, { summarize }, owner)
  await summaries.start()
  return { life, store, summarize, summaries }
}

describe('the new text of a chat', () => {
  it('is what was said since the summary, oldest first, each message cut short, the user’s own as "Me"', () => {
    const messages = [said('Anna', 'a'.repeat(2_000)), said('You', 'On my way', true), said('Anna', '   ')]
    const fresh = newText([...messages].reverse(), 0)!
    expect(fresh.more.split('\n').map(line => [line.slice(0, 7), line.length])).toEqual([
      ['Anna: a', 406],
      ['Me: On ', 13],
    ])
    expect(fresh.at).toBe(messages[1].at)
    expect(newText(messages, messages[1].at)).toBeNull()
  })

  it('leaves out a message that Telegram will delete by itself, so its words do not outlive it in a summary (Telegram API terms, 1.4)', () => {
    const fleeting: Message = { ...said('Anna', 'The door code is 4471'), fleeting: true }
    expect(newText([fleeting], 0)).toBeNull()
    expect(newText([said('Anna', 'Lunch?'), fleeting], 0)!.more).toBe('Anna: Lunch?')
  })

  it('keeps the newest messages when there is more than one fold takes', () => {
    const messages = Array.from({ length: 40 }, (_, at) => said('Anna', `${at} ${'x'.repeat(390)}`))
    const fresh = newText(messages, 0)!
    expect(fresh.more.length).toBeLessThanOrEqual(FOLD_CHARS + 20)
    expect(fresh.more).toContain('Anna: 39 ')
    expect(fresh.more).not.toContain('Anna: 0 ')
    expect(fresh.at).toBe(messages[39].at)
  })
})

describe('chat summaries', () => {
  it('G5: are off until the user turns them on: nothing is summarised and nothing is kept', async () => {
    const { summaries, summarize, store } = await setup(memory())
    expect(summaries.on).toBe(false)
    summaries.see('anna', [said('Anna', 'Lunch at the lake on Friday?')])
    await flush()
    expect(summarize).not.toHaveBeenCalled()
    expect(summaries.about('anna')).toBe('')
    expect([...store.data.keys()]).toEqual([])
  })

  it('fold only the new messages into the summary, keep it on the phone, and never give old messages again', async () => {
    const { summaries, summarize, store } = await setup()
    const first = [said('Anna', 'Lunch at the lake on Friday?'), said('You', 'Yes', true)]
    summaries.see('anna', first)
    await flush()
    expect(summarize).toHaveBeenCalledWith('', 'Anna: Lunch at the lake on Friday?\nMe: Yes', expect.anything())
    expect(summaries.about('anna')).toBe('|Anna: Lunch at the lake on Friday?\nMe: Yes')
    expect(JSON.parse(store.data.get(KEY)!)[0][0]).toBe('anna')
    await vi.advanceTimersByTimeAsync(FOLD_GAP_MS)
    summaries.see('anna', [...first, said('Anna', 'Bring the kayak')])
    await flush()
    expect(summarize).toHaveBeenLastCalledWith('|Anna: Lunch at the lake on Friday?\nMe: Yes', 'Anna: Bring the kayak', expect.anything())
    expect(summarize).toHaveBeenCalledTimes(2)
  })

  it('take everything seen of a chat while it waits its turn: its newest message from the list and its messages from when it was opened', async () => {
    const done: ((text: string) => void)[] = []
    const { summaries, summarize } = await setup(memory(ON), () => new Promise<string>(resolve => done.push(resolve)))
    summaries.see('sam', [said('Sam', 'first in line')])
    const older = said('Anna', 'Lunch at the lake?')
    const newest = said('Anna', 'Bring the kayak')
    summaries.see('anna', [older, newest])
    summaries.see('anna', [newest])
    done[0]('about Sam')
    await flush()
    expect(summarize).toHaveBeenLastCalledWith('', 'Anna: Lunch at the lake?\nAnna: Bring the kayak', expect.anything())
  })

  it('ask nothing when no message is new', async () => {
    const { summaries, summarize } = await setup()
    const messages = [said('Anna', 'hello')]
    summaries.see('anna', messages)
    await flush()
    await vi.advanceTimersByTimeAsync(FOLD_GAP_MS)
    summaries.see('anna', messages)
    await flush()
    expect(summarize).toHaveBeenCalledTimes(1)
  })

  it('are made one chat at a time, each chat that was seen in its turn, and a chat at most once a minute', async () => {
    const done: ((text: string) => void)[] = []
    const { summaries, summarize } = await setup(memory(ON), () => new Promise<string>(resolve => done.push(resolve)))
    summaries.see('anna', [said('Anna', 'one')])
    summaries.see('sam', [said('Sam', 'two')])
    expect(summarize).toHaveBeenCalledTimes(1)
    done[0]('about Anna')
    await flush()
    expect(summarize).toHaveBeenCalledTimes(2)
    expect(summarize).toHaveBeenLastCalledWith('', 'Sam: two', expect.anything())
    done[1]('about Sam')
    await flush()
    summaries.see('anna', [said('Anna', 'three')])
    await flush()
    expect(summarize).toHaveBeenCalledTimes(2)
    await vi.advanceTimersByTimeAsync(FOLD_GAP_MS)
    expect(summarize).toHaveBeenCalledTimes(3)
    expect(summarize).toHaveBeenLastCalledWith('about Anna', 'Anna: three', expect.anything())
  })

  it('keep the old summary when the model fails, and try that chat again only after five minutes', async () => {
    const kept = { ...ON, [KEY]: JSON.stringify([['anna', { about: 'Lunch plans.', at: 1 }]]) }
    const { summaries, summarize } = await setup(memory(kept), async () => Promise.reject(new Error('The voice relay answered 402')))
    const messages = [said('Anna', 'hello')]
    summaries.see('anna', messages)
    await flush()
    expect(summaries.about('anna')).toBe('Lunch plans.')
    await vi.advanceTimersByTimeAsync(FOLD_RETRY_MS - 1_000)
    expect(summarize).toHaveBeenCalledTimes(1)
    summaries.see('anna', messages)
    await vi.advanceTimersByTimeAsync(1_000)
    expect(summarize).toHaveBeenCalledTimes(2)
  })

  it('are read back from the phone at the next launch, and survive what cannot be read', async () => {
    const kept = await setup(memory({ ...ON, [KEY]: JSON.stringify([['anna', { about: 'Lunch plans.', at: 5 }], ['bad'], 7]) }))
    expect(kept.summaries.about('anna')).toBe('Lunch plans.')
    const broken = await setup(memory({ ...ON, [KEY]: '{not json' }))
    expect(broken.summaries.about('anna')).toBe('')
    broken.summaries.see('anna', [said('Anna', 'hello')])
    await flush()
    expect(broken.summarize).toHaveBeenCalledTimes(1)
  })

  it('are kept for at most 255 chats, dropping the one summarised longest ago', async () => {
    const { summaries } = await setup()
    for (let at = 0; at <= SUMMARIES_KEPT; at++) {
      summaries.see(`c${at}`, [said('Anna', `chat ${at}`)])
      await flush()
    }
    expect(summaries.about('c0')).toBe('')
    expect(summaries.about('c1')).not.toBe('')
    expect(summaries.about(`c${SUMMARIES_KEPT}`)).not.toBe('')
  })

  it('are dropped for a chat that is no longer on the glasses, on the phone too, also one still waiting its turn', async () => {
    const { summaries, store, summarize } = await setup()
    summaries.see('anna', [said('Anna', 'Lunch at the lake')])
    await flush()
    summaries.see('sam', [said('Sam', 'The demo moved')])
    await flush()
    summaries.see('anna', [said('Anna', 'Bring the kayak')])
    summaries.only(new Set(['sam']))
    await flush()
    expect(summaries.about('anna')).toBe('')
    expect(summaries.about('sam')).not.toBe('')
    expect(store.data.get(KEY)).not.toContain('anna')
    await vi.advanceTimersByTimeAsync(FOLD_GAP_MS)
    expect(summarize).toHaveBeenCalledTimes(2)
  })

  it('are one account’s own: another account on this phone reads none of them', async () => {
    const store = memory(ON)
    const mine = await setup(store)
    mine.summaries.see('anna', [said('Anna', 'Lunch at the lake')])
    await flush()
    const other = await setup(store, joining, 'telegram:2')
    expect(other.summaries.about('anna')).toBe('')
  })

  it('G5: are deleted when the user turns them off, on the phone too, and a summary on its way changes nothing', async () => {
    let done: (text: string) => void = () => {}
    const signals: AbortSignal[] = []
    const kept = { ...ON, [KEY]: JSON.stringify([['sam', { about: 'The demo.', at: 1 }]]) }
    const { summaries, store, summarize } = await setup(memory(kept), (_about, _more, signal) => {
      signals.push(signal)
      return new Promise<string>(resolve => (done = resolve))
    })
    summaries.see('anna', [said('Anna', 'Lunch at the lake')])
    await flush()
    await summaries.turn(false)
    expect(signals[0].aborted).toBe(true)
    done('Lunch at the lake.')
    await flush()
    expect(summaries.on).toBe(false)
    expect(summaries.about('anna')).toBe('')
    expect(summaries.about('sam')).toBe('')
    expect([...store.data.keys()]).toEqual([])
    summaries.see('anna', [said('Anna', 'Still there?')])
    await flush()
    expect(summarize).toHaveBeenCalledTimes(1)
    const next = await setup(store)
    expect(next.summaries.on).toBe(false)
    expect(next.summaries.about('sam')).toBe('')
  })

  it('stay on at the next launch once turned on, and tell the phone page when they change', async () => {
    const { summaries, store } = await setup(memory())
    let told = 0
    summaries.onChange(() => told++)
    await summaries.turn(true)
    expect(told).toBe(1)
    expect(store.data.get(SUMMARIES_ON_KEY)).toBe('on')
    expect((await setup(store)).summaries.on).toBe(true)
  })

  it('A4: stop with their lifetime', async () => {
    const { summaries, summarize, life } = await setup()
    life.end()
    summaries.see('anna', [said('Anna', 'hello')])
    await flush()
    expect(summarize).not.toHaveBeenCalled()
  })
})
