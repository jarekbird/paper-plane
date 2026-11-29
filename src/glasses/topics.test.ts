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
  titles?: Record<string, string>
  answer?: (question: Question) => Record<string, number> | Promise<Record<string, number>>
}

async function world(said: string[], { on = true, picks = [], titles = {}, answer = () => ({}) }: Options = {}) {
  const life = new Lifetime()
  const fake = fakeBridge()
  const store = createStore([memoryPlace()])
  const sample = demoMessenger(() => 1_700_000_000_000)
  const messenger = {
    ...sample,
    chats: async () => (await sample.chats()).map(chat => ({ ...chat, title: titles[chat.id] ?? chat.title })),
  }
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

const named = (question: Question, title: string) => question.options.find(option => option.say === `Open chat: ${title}`)?.id ?? ''
const sureOf =
  (title: string, chance = 0.95) =>
  (question: Question) => ({ [named(question, title)]: chance })
const unsure = (question: Question) => ({ [named(question, 'Anna')]: 0.3, [named(question, 'Sam')]: 0.3 })

describe('going straight to a chat, in one question to the navigator', () => {
  it('opens the chat the navigator picks, whatever words asked for it', async () => {
    const { say, router, asked } = await world(['the one with my brother'], { on: false, answer: sureOf('Sam') })
    await say()
    expect(router.current.id).toBe('chat:sam')
    expect(router.depth).toBe(2)
    expect(asked).toHaveLength(1)
  })

  it('opens a chat whose name is said on the list of chats at once, matched on the phone, and asks no model', async () => {
    for (const words of ['Sam', 'what did Sam say', 'anything from the launch crew']) {
      const { say, router, asked } = await world([words], { on: false, answer: sureOf('Anna') })
      await say()
      expect([words, router.current.id, asked.length]).toEqual([words, words.includes('Sam') ? 'chat:sam' : 'chat:launch', 0])
    }
  })

  it('S1: gives the navigator the name of each chat on the glasses with every hold, plainly, and with summaries off nothing more of them', async () => {
    const { say, asked, fake } = await world(['what is new'], { on: false, picks: ['anna', 'launch'] })
    expect(fake.lines()).toEqual(['Paper Plane', '> Anna (2)', '@ Launch crew (1)'])
    await say()
    const chats = asked[0].options.filter(option => option.say.startsWith('Open chat: '))
    expect(chats.map(option => option.say)).toEqual(['Open chat: Anna', 'Open chat: Launch crew'])
    expect(chats.every(option => option.context === undefined)).toBe(true)
    expect(asked[0].options.every(option => !('target' in option))).toBe(true)
    expect(JSON.stringify(asked[0])).not.toMatch(/Sam|Glasses news|12:30|Ben|Cy|demo time|\(2\)|@/)
  })

  it('G5: with summaries on, gives each chat’s summary with its name, and none again once they are turned off', async () => {
    const { say, asked, topics, inbox } = await world(['what is new', 'what is new'], { picks: ['anna', 'sam'] })
    topics.see('anna', [inbox.chat('anna')!.last!])
    await settle()
    await say()
    const about = (question: Question, title: string) => question.options.find(option => option.say === `Open chat: ${title}`)?.context
    expect(about(asked[0], 'Anna')).toBe(`About: ${topics.about('anna')}`)
    expect(topics.about('anna')).not.toBe('')
    expect(about(asked[0], 'Sam')).toBeUndefined()
    await topics.turn(false)
    await settle(3_500)
    await say()
    expect(asked).toHaveLength(3)
    expect(about(asked[2], 'Anna')).toBeUndefined()
  })

  it('opens the chat from inside another one, with only the list behind it', async () => {
    const { say, router, fake } = await world(['go to Sam'], { on: false, answer: sureOf('Sam') })
    fake.tap()
    await settle()
    expect(router.current.id).toBe('chat:anna')
    await say()
    expect(router.current.id).toBe('chat:sam')
    expect(router.depth).toBe(2)
  })

  const unsureOfTwo = (question: Question) => ({ [named(question, 'Anna')]: 0.4, [named(question, 'Launch crew')]: 0.4 })

  it('S1: says nothing of the row the cursor is on where the rows are chats: not on the list, and not on Earshot’s "Which one?", whose rows keep the labels of the moment they were made', async () => {
    const { say, asked, fake, messenger } = await world(['the one with my brother', 'the first'], {
      on: false,
      picks: ['anna', 'launch'],
      answer: unsureOfTwo,
    })
    await say()
    expect(asked[0].screen).toBe('The list of chats')
    expect(fake.lines()).toEqual(['Which one?', '> Open chat: Anna (2)', 'Open chat: @ Launch crew (1)'])
    messenger.arrive('anna', 'Anna', 'One more thing')
    await settle()
    await say()
    expect(asked).toHaveLength(2)
    expect(asked[1].screen).toBeUndefined()
    expect(JSON.stringify(asked[1])).not.toMatch(/\(2\)|\(3\)|\(1\)|@|Selected/)
  })

  it('S1: says nothing on "Which one?" of a chat that was taken off the glasses while it was shown there', async () => {
    const { say, asked, inbox } = await world(['the one with my brother', 'the first'], {
      on: false,
      picks: ['anna', 'launch'],
      answer: unsureOfTwo,
    })
    await say()
    await inbox.pick(['launch'])
    await settle()
    await say()
    expect(asked).toHaveLength(2)
    expect(JSON.stringify(asked[1])).not.toMatch(/Anna/)
    expect(JSON.stringify(asked[1])).toMatch(/Open chat: Launch crew/)
  })

  it('S1: says of the screen only its own fixed words where the rows are chats, whatever a chat is called: a name of two lines leaves no second line behind', async () => {
    const twoLines = 'Team\nPrivate'
    const { say, asked, inbox } = await world(['the one with my brother', 'the first'], {
      on: false,
      picks: ['anna', 'launch'],
      titles: { anna: twoLines },
      answer: question => ({ [named(question, twoLines)]: 0.4, [named(question, 'Launch crew')]: 0.4 }),
    })
    await say()
    expect(asked[0].screen).toBe('The list of chats')
    expect(asked[0].options.filter(option => option.say.includes('Private')).map(option => option.say)).toEqual([`Open chat: ${twoLines}`])
    expect(JSON.stringify(asked[0])).not.toMatch(/\(2\)/)
    await inbox.pick(['launch'])
    await settle()
    await say()
    expect(asked).toHaveLength(2)
    expect(asked[1].screen).toBeUndefined()
    expect(JSON.stringify(asked[1])).not.toMatch(/Team|Private|\(2\)/)
  })

  it('keeps a message that is asked for politely: "please message Sam ..." on the list is a message to Sam, not only his chat', async () => {
    const { say, fake, asked } = await world(['please message Sam I will be late'], {
      on: false,
      answer: question => ({ [question.options.find(option => option.say === 'Message someone')?.id ?? '']: 0.95 }),
    })
    await say()
    expect(asked).toHaveLength(1)
    expect(fake.lines().slice(0, 2)).toEqual(['To Sam', 'I will be late'])
  })

  it('still matches a chat named after a command on the phone, and asks no model', async () => {
    const { say, router, asked } = await world(['open Sam'], { answer: sureOf('Anna') })
    await say()
    expect(router.current.id).toBe('chat:sam')
    expect(asked).toEqual([])
  })
})

describe('a chat asked for by what it is about, when the one question leaves the navigator unsure', () => {
  const summarised = async (said: string[], answers: Options['answer'][], options: Options = {}) => {
    let at = 0
    const made = await world(said, { ...options, answer: question => (answers[at++] ?? (() => ({})))(question) })
    made.topics.see('anna', [made.inbox.chat('anna')!.last!])
    made.topics.see('sam', [made.inbox.chat('sam')!.last!])
    await settle()
    return made
  }

  it('asks once more, with the words and only the chats that have a summary, and opens the chat the navigator is then sure of', async () => {
    const { say, router, asked, topics } = await summarised(['the one about the kayak'], [unsure, sureOf('Sam', 0.8)])
    await say()
    expect(asked).toHaveLength(2)
    expect(asked[1].words).toBe('the one about the kayak')
    expect(asked[1].options.map(option => option.say)).toEqual(['None of these', 'Open chat: Anna', 'Open chat: Sam'])
    expect(asked[1].options[1].context).toBe(`About: ${topics.about('anna')}`)
    expect(Object.keys(asked[1]).sort()).toEqual(['options', 'screen', 'words'])
    expect(router.current.id).toBe('chat:sam')
  })

  it('asks only once when the navigator was sure the first time', async () => {
    const { say, asked, router } = await summarised(['the lake people'], [sureOf('Sam')])
    await say()
    expect(asked).toHaveLength(1)
    expect(router.current.id).toBe('chat:sam')
  })

  it('G5: asks only once while summaries are off', async () => {
    const { say, asked } = await world(['the one about the kayak'], { on: false, answer: unsure })
    await say()
    expect(asked).toHaveLength(1)
  })

  it('opens no chat when the navigator is not sure the second time either', async () => {
    const { say, router } = await summarised(['the one about the kayak'], [unsure, unsure])
    await say()
    await settle(2_500)
    expect(router.current.id).not.toMatch(/^chat:/)
  })

  it('keeps the first answer when the second question cannot be asked', async () => {
    const { say, router, asked } = await summarised(
      ['the one about the kayak'],
      [unsure, () => Promise.reject(new Error('The voice relay answered 502'))],
    )
    await say()
    await settle(2_500)
    expect(asked).toHaveLength(2)
    expect(router.current.id).not.toMatch(/^chat:/)
  })

  it('G5: asks no second question when summaries were turned off while the first was on its way', async () => {
    let release: () => void = () => {}
    const { say, asked, topics } = await summarised(
      ['the one about the kayak'],
      [question => new Promise(resolve => (release = () => resolve(unsure(question))))],
    )
    const saying = say()
    await settle()
    await topics.turn(false)
    release()
    await saying
    await settle(2_500)
    expect(asked).toHaveLength(1)
  })

  it('S1: asks the second question only about the chats that are on the glasses when it is sent, not when the hold began', async () => {
    let release: () => void = () => {}
    const { say, asked, inbox, topics } = await summarised(
      ['the one about the kayak'],
      [question => new Promise(resolve => (release = () => resolve(unsure(question))))],
    )
    const saying = say()
    await settle()
    await inbox.pick(['sam'])
    topics.allow(new Set(['sam']))
    release()
    await saying
    await settle(2_500)
    expect(asked).toHaveLength(2)
    expect(asked[1].options.map(option => option.say)).toEqual(['None of these', 'Open chat: Sam'])
  })

  it('G5: opens no chat on a second answer that comes after summaries were turned off', async () => {
    let release: () => void = () => {}
    const { say, router, topics } = await summarised(
      ['the one about the kayak'],
      [unsure, question => new Promise(resolve => (release = () => resolve(sureOf('Sam', 0.9)(question))))],
    )
    const saying = say()
    await settle()
    await topics.turn(false)
    release()
    await saying
    await settle(2_500)
    expect(router.current.id).not.toMatch(/^chat:/)
  })

  it('does so from inside a chat when "open" was said, and keeps the words as the reply when no chat is about them', async () => {
    const found = await summarised(['open the chat about the kayak'], [unsure, sureOf('Sam', 0.8)])
    found.fake.tap()
    await settle()
    await found.say()
    expect(found.router.current.id).toBe('chat:sam')
    const none = await summarised(['open the window please'], [() => ({}), () => ({})])
    none.fake.tap()
    await settle()
    await none.say()
    expect(none.fake.lines().slice(0, 2)).toEqual(['To Anna', 'open the window please'])
  })
})

describe('in a chat, words that name another chat', () => {
  const inAnna = async (said: string, chance: number) => {
    const made = await world([said], { on: false, answer: sureOf('Sam', chance) })
    made.fake.tap()
    await settle()
    await made.say()
    return made
  }

  it('stay the reply when the navigator is only fairly sure they ask to go there: a reply may mention a chat', async () => {
    const { fake, router } = await inAnna('can you ask Sam', 0.77)
    expect(fake.lines().slice(0, 2)).toEqual(['To Anna', 'can you ask Sam'])
    expect(router.current.id).not.toBe('chat:sam')
  })

  it('open that chat when the navigator is very sure', async () => {
    const { router } = await inAnna('switch to Sam', 0.97)
    expect(router.current.id).toBe('chat:sam')
  })

  it('open that chat at the usual bar when they are nothing but its name', async () => {
    const { router } = await inAnna('Sam', 0.7)
    expect(router.current.id).toBe('chat:sam')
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
