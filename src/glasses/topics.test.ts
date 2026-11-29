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

interface Options {
  on?: boolean
  picks?: string[]
  answer?: (question: Question) => Record<string, number> | Promise<Record<string, number>>
}

const sureOf = (title: string) => (question: Question) => ({
  [question.options.find(option => option.say.endsWith(`: ${title}`))?.id ?? '']: 0.9,
})

async function world(said: string[], { on = true, picks = [], answer = () => ({}) }: Options = {}) {
  const life = new Lifetime()
  const fake = fakeBridge()
  const store = createStore([memoryPlace()])
  const messenger = demoMessenger(() => 1_700_000_000_000)
  const inbox = new Inbox(life, messenger, store)
  await inbox.start()
  await inbox.pick(picks)
  const summarize = vi.fn(demoSummarizer().summarize)
  const kept = storeOver([memoryPlace()]).summaries
  const topics = new ChatSummaries(life, kept, { summarize }, 'sample')
  await topics.start()
  await topics.turn(on)
  topics.allow(new Set(inbox.shown().map(chat => chat.id)))
  const asked: Question[] = []
  const model: NavigatorModel = {
    choose: async question => {
      asked.push(question)
      return answer(question)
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
  return { ...app, life, fake, inbox, messenger, topics, kept, summarize, asked, say }
}

beforeEach(() => void vi.useFakeTimers())
afterEach(() => void vi.useRealTimers())

describe('asking for a chat by what it is about', () => {
  it('G5, S1: asks no model about the chats while chat summaries are off, and shows the list to choose from', async () => {
    const { say, asked, fake, summarize } = await world(['open the chat about the kayak'], { on: false })
    await say()
    await settle(2_500)
    expect(asked).toEqual([])
    expect(summarize).not.toHaveBeenCalled()
    expect(fake.lines()[0]).toBe('Which chat?')
  })

  it('opens the chat the model is sure of, when the phone found no chat by name', async () => {
    const { say, router, fake } = await world(['open the chat about the kayak'], { answer: sureOf('Sam') })
    await say()
    expect(router.current.id).toBe('chat:sam')
    expect(router.depth).toBe(2)
    expect(fake.lines()[0]).toBe('Sam')
  })

  it('S1: gives the model the words, the name of each chat on the glasses and its summary, and nothing else', async () => {
    const { say, asked, topics, inbox } = await world(['open the chat about the kayak'], { picks: ['anna', 'sam'] })
    topics.see('anna', [(await inbox.chat('anna'))!.last!])
    await settle()
    await say()
    expect(asked).toHaveLength(1)
    expect(asked[0].words).toBe('open the chat about the kayak')
    expect(asked[0].options.map(option => option.say)).toEqual(['None of these', 'Open chat: Anna', 'Open chat: Sam'])
    expect(asked[0].options[1].context).toBe(`About: ${topics.about('anna')}`)
    expect(topics.about('anna')).not.toBe('')
    expect(asked[0].options[2].context).toBeUndefined()
    expect(Object.keys(asked[0]).sort()).toEqual(['options', 'screen', 'words'])
  })

  it('asks no model when nothing but the command was said: "open the chat" shows the list at once', async () => {
    for (const words of ['open the chat', 'open a chat please', 'message someone', 'Open.']) {
      const { say, asked, fake } = await world([words], { answer: sureOf('Sam') })
      await say()
      await settle(2_500)
      expect([words, asked.length, fake.lines()[0]]).toEqual([words, 0, 'Which chat?'])
    }
  })

  it('shows the list to choose from when the model is not sure', async () => {
    const { say, router, fake } = await world(['open the chat about the kayak'], {
      answer: question => ({ [question.options[1].id]: 0.4, [question.options[2].id]: 0.3 }),
    })
    await say()
    await settle(2_500)
    expect(router.current.id).toBe('pick-chat')
    expect(fake.lines()[0]).toBe('Which chat?')
  })

  it('shows the list to choose from when the model cannot be asked', async () => {
    const { say, fake } = await world(['open the chat about the kayak'], {
      answer: () => Promise.reject(new Error('The voice relay answered 502')),
    })
    await say()
    await settle(2_500)
    expect(fake.lines()[0]).toBe('Which chat?')
  })

  it('still matches a chat said by name on the phone, and asks no model', async () => {
    const { say, router, asked } = await world(['open Sam'], { answer: sureOf('Anna') })
    await say()
    expect(router.current.id).toBe('chat:sam')
    expect(asked).toEqual([])
  })

  it('finds the chat for "message" too, and opens it for the user to say the message', async () => {
    const { say, router } = await world(['message the one about the kayak'], { answer: sureOf('Sam') })
    await say()
    expect(router.current.id).toBe('chat:sam')
  })

  it('A5: goes nowhere when the user has moved on before the model answered', async () => {
    let release: (chances: Record<string, number>) => void = () => {}
    const { say, router, fake } = await world(['open the chat about the kayak'], {
      answer: question => new Promise(resolve => (release = () => resolve(sureOf('Sam')(question)))),
    })
    await say()
    await settle(3_000)
    fake.tap()
    await settle()
    const opened = router.current.id
    expect(opened).toMatch(/^chat:/)
    release({})
    await settle()
    expect(router.current.id).toBe(opened)
  })
})

describe('a lookup that is still waiting for the model', () => {
  const waiting = () => {
    let release: () => void = () => {}
    const answer = (question: Question) =>
      new Promise<Record<string, number>>(resolve => (release = () => resolve(sureOf('Sam')(question))))
    return { answer, release: () => release() }
  }

  it('A5: is called off by a new hold, so its answer cannot open a chat while the user is speaking again', async () => {
    const held = waiting()
    const { say, router, fake } = await world(['open the chat about the kayak', 'never mind'], { answer: held.answer })
    await say()
    fake.hold()
    await settle(50)
    held.release()
    await settle()
    expect(router.current.id).toBe('chats')
    fake.release()
    await settle()
    expect(router.current.id).not.toBe('chat:sam')
  })

  it('A5: is called off when the user goes somewhere else, also when they are back on the list before the answer', async () => {
    const held = waiting()
    const { say, router, fake } = await world(['open the chat about the kayak'], { answer: held.answer })
    await say()
    await settle(3_000)
    fake.tap()
    await settle()
    expect(router.current.id).toBe('chat:anna')
    fake.double()
    await settle()
    expect(router.current.id).toBe('chats')
    held.release()
    await settle()
    expect(router.current.id).toBe('chats')
  })

  it('G5: is called off the moment chat summaries are turned off, though their deletion on the phone is still going on', async () => {
    const held = waiting()
    const { say, router, topics, kept } = await world(['open the chat about the kayak'], { answer: held.answer })
    await say()
    kept.save = () => new Promise<void>(() => {})
    void topics.turn(false)
    held.release()
    await settle(3_000)
    expect(router.current.id).toBe('chats')
  })

  it('G5: is called off when chat summaries are turned off meanwhile', async () => {
    const held = waiting()
    const { say, router, topics } = await world(['open the chat about the kayak'], { answer: held.answer })
    await say()
    await topics.turn(false)
    held.release()
    await settle()
    expect(router.current.id).toBe('chats')
  })
})

describe('what the glasses give the chat summaries', () => {
  it('is the messages of a chat the user opens, while summaries are on', async () => {
    const { fake, summarize } = await world([])
    fake.tap()
    await settle()
    expect(summarize).toHaveBeenCalledTimes(1)
    expect(summarize.mock.calls[0][1]).toContain('Anna: ')
  })

  it('S1: is nothing of a chat that is no longer on the glasses, though its screen is still open and a message arrives in it', async () => {
    const { fake, summarize, topics, messenger } = await world([])
    fake.tap()
    await settle()
    expect(summarize).toHaveBeenCalledTimes(1)
    topics.allow(new Set(['sam']))
    messenger.arrive('anna', 'Anna', 'One more thing')
    await settle(61_000)
    expect(summarize).toHaveBeenCalledTimes(1)
  })

  it('G5: is nothing while they are off', async () => {
    const { fake, summarize } = await world([], { on: false })
    fake.tap()
    await settle()
    expect(summarize).not.toHaveBeenCalled()
  })
})
