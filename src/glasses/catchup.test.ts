import { createStore, Lifetime, memoryPlace, SAMPLE_RATE, scriptedSpeech, type NavigatorModel, type Question } from 'earshot'
import { fakeBridge } from 'earshot/testing'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { demoMessenger } from '../demo/messenger.ts'
import { demoSummarizer } from '../demo/summary.ts'
import { Inbox } from '../inbox.ts'
import { Phrases } from '../phrases.ts'
import { storeOver } from '../store.ts'
import { ChatSummaries } from '../summaries.ts'
import { startGlasses } from './app.ts'
import { display } from './display.ts'

const settle = (ms = 500) => vi.advanceTimersByTimeAsync(ms)
const tone = (ms: number) => new Uint8Array(new Int16Array((ms / 1000) * SAMPLE_RATE).map((_, at) => 8_000 * Math.sin(at / 5)).buffer)
const CATCH_UP = 'Catch up'

interface Options {
  on?: boolean
  picks?: string[]
  summarised?: string[]
  summary?: string
}

async function world(said: string[] = [], { on = true, picks = ['anna', 'sam', 'launch'], summarised = [], summary }: Options = {}) {
  const life = new Lifetime()
  const fake = fakeBridge()
  const store = createStore([memoryPlace()])
  const messenger = demoMessenger(() => 1_700_000_000_000)
  const inbox = new Inbox(life, messenger, store)
  await inbox.start()
  await inbox.pick(picks)
  const summarize = vi.fn(summary === undefined ? demoSummarizer().summarize : async () => summary)
  const topics = new ChatSummaries(life, storeOver([memoryPlace()]).summaries, { summarize }, 'sample')
  await topics.start()
  await topics.turn(on)
  topics.allow(new Set(inbox.shown().map(chat => chat.id)))
  const asked: Question[] = []
  const model: NavigatorModel = {
    choose: async question => {
      asked.push(question)
      const option = question.options.find(one => one.say === CATCH_UP)
      return option ? { [option.id]: 0.95 } : {}
    },
  }
  const app = startGlasses(life, display(life, fake.bridge), {
    inbox,
    messenger,
    phrases: new Phrases(store),
    hearing: { transcribe: scriptedSpeech(said), model },
    topics,
  })
  for (const chat of summarised) topics.see(chat, [inbox.chat(chat)!.last!])
  await settle()
  const say = async () => {
    fake.hold()
    await settle(50)
    fake.sound(tone(400))
    fake.sound(tone(400))
    fake.release()
    await settle()
  }
  const pick = async () => {
    fake.pick(CATCH_UP)
    await settle()
  }
  const inMenu = () => fake.menuItems().some(item => item.name === CATCH_UP)
  return { ...app, life, fake, inbox, topics, summarize, asked, say, pick, inMenu }
}

beforeEach(() => void vi.useFakeTimers())
afterEach(() => void vi.useRealTimers())

describe('catch up: the summaries of the chats on the glasses, to read', () => {
  it('A8, G5: is not offered while Chat summaries are off, in the menu or to the navigator, since nothing was summarised', async () => {
    const { say, inMenu, asked, router, summarize } = await world(['catch up'], { on: false, summarised: ['anna'] })
    expect(inMenu()).toBe(false)
    await say()
    expect(asked[0].options.some(option => option.say === CATCH_UP)).toBe(false)
    expect(router.current.id).toBe('chats')
    expect(summarize).not.toHaveBeenCalled()
  })

  it('A8: is not offered while no chat on the glasses has a summary yet, so it never opens an empty page', async () => {
    const { say, inMenu, asked, router } = await world(['catch up'])
    expect(inMenu()).toBe(false)
    await say()
    expect(asked[0].options.some(option => option.say === CATCH_UP)).toBe(false)
    expect(router.current.id).toBe('chats')
  })

  it('A8: is offered as soon as the first summary is there, and no longer once Chat summaries are turned off', async () => {
    const { inMenu, topics, inbox } = await world()
    topics.see('anna', [inbox.chat('anna')!.last!])
    await settle()
    expect(inMenu()).toBe(true)
    await topics.turn(false)
    await settle()
    expect(inMenu()).toBe(false)
  })

  it('G5: shows each chat on the glasses that has a summary, its name and then its summary, and no chat without one', async () => {
    const { fake, pick, topics } = await world([], { summarised: ['anna', 'launch'], summary: 'Lunch is at noon.' })
    expect([topics.about('anna'), topics.about('sam'), topics.about('launch')]).toEqual(['Lunch is at noon.', '', 'Lunch is at noon.'])
    await pick()
    expect(fake.lines()).toEqual(['Catch up', 'Anna', 'Lunch is at noon.', 'Launch crew', 'Lunch is at noon.'])
    expect(fake.boxes().map(box => box.text)).toContain('Anna\nLunch is at noon.\n\nLaunch crew\nLunch is at noon.')
  })

  it('S1: shows nothing of a chat that is no longer on the glasses, though its summary is still kept', async () => {
    const { fake, pick, topics, inbox } = await world([], { summarised: ['anna', 'sam'], summary: 'Lunch is at noon.' })
    await inbox.pick(['sam'])
    await settle()
    expect(topics.about('anna')).toBe('Lunch is at noon.')
    await pick()
    expect(fake.lines()).toEqual(['Catch up', 'Sam', 'Lunch is at noon.'])
  })

  it('A7: opens from Even’s menu and by voice alike', async () => {
    const { pick, say, fake, router, asked } = await world(['what did I miss'], { summarised: ['anna'] })
    await pick()
    expect(router.current.id).toBe('catch-up')
    fake.double()
    await settle()
    expect(router.current.id).toBe('chats')
    await say()
    expect(router.current.id).toBe('catch-up')
    expect(asked).toHaveLength(1)
  })

  it('G5, S1: asks no model and summarises nothing when it is opened: it shows what the phone already keeps', async () => {
    const { pick, fake, topics, asked, summarize } = await world([], { summarised: ['anna'] })
    const before = summarize.mock.calls.length
    await pick()
    expect(fake.lines().slice(2).join(' ')).toBe(topics.about('anna'))
    expect(asked).toEqual([])
    expect(summarize).toHaveBeenCalledTimes(before)
  })

  it('S6: shows a summary as plain text, without what the glasses cannot draw', async () => {
    const { pick, fake } = await world([], { summarised: ['anna'], summary: 'Lunch\u200b is at `noon`.' })
    await pick()
    expect(fake.lines().slice(1)).toEqual(['Anna', "Lunch is at 'noon'."])
  })

  it('scrolls a long digest by swipes, both ways, and a double tap goes back to the list', async () => {
    const long = Array.from({ length: 12 }, (_, at) => `Point ${at + 1} of the plan, long enough to fill a row of the display.`).join(' ')
    const { pick, fake, router } = await world([], { summarised: ['anna', 'sam'], summary: long })
    await pick()
    const first = fake.lines()[1]
    expect(first).toBe('Anna')
    fake.down()
    await settle()
    expect(fake.lines()[1]).not.toBe(first)
    fake.up()
    await settle()
    expect(fake.lines()[1]).toBe(first)
    fake.double()
    await settle()
    expect(router.current.id).toBe('chats')
  })

  it('G5: takes the summaries off the glasses when Chat summaries are turned off while they are being read', async () => {
    const { pick, fake, topics } = await world([], { summarised: ['anna'], summary: 'Lunch is at noon.' })
    await pick()
    await topics.turn(false)
    await settle()
    expect(fake.lines().join(' ')).not.toContain('Lunch')
    expect(fake.lines()).toEqual(['Catch up', 'Nothing to catch up on'])
  })
})
