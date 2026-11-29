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
const DRAFTS = ['See you at 12:30', 'Works for me', 'OK']

async function world({
  on = true,
  drafts = DRAFTS,
  said = [] as string[],
  slow = undefined as (() => Promise<string[]>) | undefined,
} = {}) {
  const life = new Lifetime()
  const fake = fakeBridge()
  const store = createStore([memoryPlace()])
  const messenger = demoMessenger(() => 1_700_000_000_000)
  const inbox = new Inbox(life, messenger, store)
  await inbox.start()
  await inbox.pick(['anna', 'launch'])
  const draft = vi.fn(async (_message: string, _signal: AbortSignal) => (slow ? slow() : drafts))
  const topics = new ChatSummaries(life, storeOver([memoryPlace()]).summaries, demoSummarizer(), 'sample', Date.now, { draft })
  await topics.start()
  await topics.turn(on)
  topics.allow(new Set(inbox.shown().map(chat => chat.id)))
  const asked: Question[] = []
  const model: NavigatorModel = {
    choose: async question => {
      asked.push(question)
      return {}
    },
  }
  const app = startGlasses(life, display(life, fake.bridge), {
    inbox,
    messenger,
    phrases: new Phrases(store),
    hearing: { transcribe: scriptedSpeech(said), model },
    topics,
  })
  await settle()
  const say = async () => {
    fake.hold()
    await settle(50)
    fake.sound(tone(400))
    fake.sound(tone(400))
    fake.release()
    await settle()
  }
  return { ...app, fake, messenger, draft, asked, say }
}

beforeEach(() => void vi.useFakeTimers({ now: new Date('2026-11-29T10:00:00Z') }))
afterEach(() => void vi.useRealTimers())

describe('replies drafted by a model, under the Chat summaries switch', () => {
  it('G5, S5: with the switch on, the short answers offer the replies drafted for the newest message after the fixed ones, and a tap sends exactly the one shown', async () => {
    const { fake, draft, messenger } = await world()
    fake.tap()
    await settle()
    expect(draft).toHaveBeenCalledTimes(1)
    expect(draft.mock.calls[0][0]).toBe('I can do 12:30 at the usual place.')
    fake.tap()
    await settle()
    expect(fake.lines()).toEqual(['To Anna', '> OK', 'Thanks', 'On my way', 'See you at 12:30', 'Works for me'])
    fake.down()
    fake.down()
    fake.down()
    await settle()
    expect(fake.lines()[4]).toBe('> See you at 12:30')
    fake.tap()
    await settle()
    expect((await messenger.history('anna', 5)).at(-1)).toMatchObject({ text: 'See you at 12:30', mine: true })
    expect(fake.lines().at(-1)).toBe('Sent. Tap to undo')
  })

  it('S6: the cursor starts on a fixed answer, never on words a model made from someone else’s message', async () => {
    const { fake } = await world()
    fake.tap()
    await settle()
    fake.tap()
    await settle()
    expect(fake.lines()[1]).toBe('> OK')
  })

  it('G5: with the switch off, no message is given to the drafter, and the short answers are the fixed ones', async () => {
    const { fake, draft } = await world({ on: false })
    fake.tap()
    await settle()
    fake.tap()
    await settle()
    expect(draft).not.toHaveBeenCalled()
    expect(fake.lines()).toEqual(['To Anna', '> OK', 'Thanks', 'On my way'])
  })

  it('S1: a drafted reply is made from a message, so the navigator is never given its words', async () => {
    const { fake, say, asked } = await world({ said: ['the second one'] })
    fake.tap()
    await settle()
    fake.tap()
    await settle()
    await say()
    expect(asked).toHaveLength(1)
    const given = JSON.stringify(asked[0])
    for (const text of ['See you at 12:30', 'Works for me']) expect(given).not.toContain(text)
  })

  it('C5: a draft too long for one row is left out, so every answer can be read whole before it is picked', async () => {
    const { fake } = await world({ drafts: ['W'.repeat(80), 'Works for me'] })
    fake.tap()
    await settle()
    fake.tap()
    await settle()
    expect(fake.lines()).toEqual(['To Anna', '> OK', 'Thanks', 'On my way', 'Works for me'])
  })

  it('S5: a draft with a character the glasses cannot draw is left out, so nothing can be sent that could not be read', async () => {
    const { fake } = await world({ drafts: ['Sounds good 🦄', 'Works for me'] })
    fake.tap()
    await settle()
    fake.tap()
    await settle()
    expect(fake.lines()).toEqual(['To Anna', '> OK', 'Thanks', 'On my way', 'Works for me'])
  })

  it('shows drafts that arrive while the short answers are open, below the answers already there, so nothing moves under the cursor', async () => {
    let made: (texts: string[]) => void = () => {}
    const { fake } = await world({ slow: () => new Promise<string[]>(resolve => (made = resolve)) })
    fake.tap()
    await settle()
    fake.tap()
    await settle()
    expect(fake.lines()).toEqual(['To Anna', '> OK', 'Thanks', 'On my way'])
    made(['Works for me'])
    await settle()
    expect(fake.lines()).toEqual(['To Anna', '> OK', 'Thanks', 'On my way', 'Works for me'])
  })

  it('offers no draft once the user has answered: the drafts were for a message that is no longer the newest', async () => {
    const { fake } = await world()
    fake.tap()
    await settle()
    fake.tap()
    await settle()
    fake.tap()
    await settle(6_000)
    expect(fake.lines()[1]).toBe('You: OK')
    fake.tap()
    await settle()
    expect(fake.lines()).toEqual(['To Anna', '> OK', 'Thanks', 'On my way'])
  })

  it('drafts nothing for a chat whose newest message is the user’s own: there is nothing to answer', async () => {
    const { fake, draft, messenger } = await world()
    await messenger.send('anna', 'See you there', {})
    fake.tap()
    await settle()
    expect(draft).not.toHaveBeenCalled()
  })
})
