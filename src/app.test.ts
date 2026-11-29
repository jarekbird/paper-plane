import { createStore, Lifetime, memoryPlace, type Store } from 'earshot'
import { fakeBridge } from 'earshot/testing'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { startApp } from './app.ts'
import { DEMO_CODE, DEMO_WHO, demoAccount, type DemoSession } from './demo/account.ts'
import { DEMO_PAIR_CODE, demoCalendarAccount } from './demo/calendar-account.ts'
import { demoCalendar } from './demo/calendar.ts'
import { DEMO_PICKS, demoMessenger } from './demo/messenger.ts'
import { display } from './glasses/display.ts'
import type { Account, Summarizer, Who } from './messenger.ts'
import { storeOver, type Kept } from './store.ts'

const settle = (ms = 500) => vi.advanceTimersByTimeAsync(ms)
const SAMPLE_HOME = ['Sample chats', '> Anna (2)', '@ Launch crew (1)', 'Glasses news']
const OFFLINE = ['Paper Plane', 'Cannot reach Telegram', 'Tap to try again']
const OWN_HOME = ['Paper Plane', '> Anna (2)', '@ Launch crew (1)', 'Glasses news', 'Sam']
const CONNECTING = ['Paper Plane', 'Connecting to Telegram…']

interface Options {
  calendar?: 'sample only' | 'not connected' | 'connected'
  signedIn?: boolean
  telegram?: boolean
  store?: Store
  who?: Who
  wrap?: (account: Account) => Account
  summarize?: Summarizer['summarize']
  kept?: Kept
}

async function world(options: Options = {}) {
  const life = new Lifetime()
  const fake = fakeBridge()
  const store = options.store ?? createStore([memoryPlace()])
  const session: DemoSession = { signedIn: options.signedIn ?? false }
  const sample = demoMessenger(() => 1_700_000_000_000)
  const own = demoMessenger(() => 1_700_000_000_000)
  const account = demoAccount(session, false, options.who ?? DEMO_WHO)
  const phones: string[] = []
  const google = { connected: options.calendar === 'connected' }
  const ownCalendar = demoCalendar()
  const calendar = options.calendar
    ? {
        sample: demoCalendar(),
        ...(options.calendar === 'sample only' ? {} : { own: { account: demoCalendarAccount(google), calendar: () => ownCalendar } }),
      }
    : undefined
  const app = await startApp({
    life,
    display: display(life, fake.bridge),
    store,
    sample: { messenger: sample, picks: DEMO_PICKS },
    ...(options.telegram === false ? {} : { telegram: { account: options.wrap ? options.wrap(account) : account, messenger: own } }),
    ...(calendar ? { calendar } : {}),
    ...(options.summarize && options.kept ? { summaries: { summarizer: { summarize: options.summarize }, kept: options.kept } } : {}),
    phone: (_, parts) => void phones.push(parts.note),
  })
  await settle()
  const signIn = async () => {
    await app.signIn!.phone('+1 555 010 0199')
    await app.signIn!.code(DEMO_CODE)
    await settle()
  }
  return { app, life, fake, store, session, sample, own, signIn, phones, account }
}

beforeEach(() => void vi.useFakeTimers())
afterEach(() => void vi.useRealTimers())

describe('which account the glasses show', () => {
  it('is the sample account, with its sample picks, until someone signs in', async () => {
    const { app, fake } = await world()
    expect(app.scope()).toBe('sample')
    expect(fake.lines()).toEqual(SAMPLE_HOME)
  })

  it('is the user’s own after sign-in: every chat, since nothing is picked yet', async () => {
    const { app, fake, signIn } = await world()
    await signIn()
    expect(app.scope()).toBe('telegram')
    expect(fake.lines()).toEqual(OWN_HOME)
  })

  it('keeps the user’s picks for the next launch, apart from the sample account’s', async () => {
    const first = await world()
    await first.signIn()
    await first.app.inbox()!.pick(['sam'])
    await settle()
    expect(first.fake.lines()).toEqual(['Paper Plane', '> Sam'])
    const next = await world({ signedIn: true, store: first.store })
    expect(next.app.scope()).toBe('telegram')
    expect(next.fake.lines()).toEqual(['Paper Plane', '> Sam'])
    await next.app.signIn!.signOut()
    await settle()
    expect(next.fake.lines()).toEqual(SAMPLE_HOME)
  })

  it('S1: gives a second user of the same phone none of the first user’s picks', async () => {
    const first = await world()
    await first.signIn()
    await first.app.inbox()!.pick(['sam', 'launch'])
    await settle()
    const second = await world({ signedIn: true, store: first.store, who: { id: 'someone-else', name: 'Someone else' } })
    expect(second.app.scope()).toBe('telegram')
    expect(second.fake.lines()).toEqual(OWN_HOME)
  })

  it('goes back to the sample account on sign-out, and the sign-in is gone', async () => {
    const { app, fake, signIn, session } = await world()
    await signIn()
    await app.signIn!.signOut()
    await settle()
    expect(session.signedIn).toBe(false)
    expect(app.scope()).toBe('sample')
    expect(fake.lines()).toEqual(SAMPLE_HOME)
  })

  it('A4: stops showing the account that was left: its messages no longer reach the glasses', async () => {
    const { fake, signIn, sample } = await world()
    await signIn()
    sample.arrive('anna', 'Anna', 'Still there?')
    await settle()
    expect(fake.lines()).toEqual(OWN_HOME)
  })

  it('has no sign-in at all in a build without Telegram', async () => {
    const { app, fake } = await world({ telegram: false })
    expect(app.signIn).toBeNull()
    expect(fake.lines()).toEqual(SAMPLE_HOME)
  })
})

describe('at launch, while Telegram has not answered yet', () => {
  const slow = () => {
    let answer = () => {}
    const wrap = (account: Account): Account => ({
      ...account,
      restore: async () => {
        await new Promise<void>(resolve => (answer = resolve))
        return account.restore()
      },
    })
    return { wrap, answer: () => answer() }
  }

  it('shows a returning user that it is connecting, on the glasses and on the phone, then their own chats', async () => {
    const telegram = slow()
    const { app, fake, phones } = await world({ signedIn: true, wrap: telegram.wrap })
    await settle(30_000)
    expect(app.scope()).toBe('connecting')
    expect(fake.lines()).toEqual(CONNECTING)
    expect(phones).toEqual(['Connecting to Telegram…'])
    telegram.answer()
    await settle()
    expect(app.scope()).toBe('telegram')
    expect(fake.lines()).toEqual(OWN_HOME)
  })

  it('shows a new user the sample chats at once', async () => {
    const telegram = slow()
    const { app, fake, phones } = await world({ wrap: telegram.wrap })
    expect(app.scope()).toBe('sample')
    expect(fake.lines()).toEqual(SAMPLE_HOME)
    expect(phones).toHaveLength(1)
  })

  it('falls back to the sample chats when the sign-in turns out to be gone', async () => {
    const telegram = slow()
    const made = await world({ signedIn: true, wrap: telegram.wrap })
    made.session.signedIn = false
    telegram.answer()
    await settle()
    expect(made.app.scope()).toBe('sample')
    await settle(5_000)
    expect(made.fake.lines()).toEqual(SAMPLE_HOME)
  })

  it('says on the glasses that Telegram cannot be reached, and never shows sample chats in the user’s place', async () => {
    let online = false
    const made = await world({
      signedIn: true,
      wrap: account => ({
        ...account,
        restore: async () => {
          if (!online) throw new Error('offline')
          return account.restore()
        },
      }),
    })
    expect(made.app.scope()).toBe('offline')
    expect(made.fake.lines()).toEqual(OFFLINE)
    made.fake.tap()
    await settle()
    expect(made.fake.lines()).toEqual(OFFLINE)
    online = true
    made.fake.tap()
    await settle()
    expect(made.app.scope()).toBe('telegram')
    expect(made.fake.lines()).toEqual(OWN_HOME)
  })

  it('shows the user’s chats when the phone page’s "Try again" gets through', async () => {
    let online = false
    const made = await world({
      signedIn: true,
      wrap: account => ({
        ...account,
        restore: async () => {
          if (!online) throw new Error('offline')
          return account.restore()
        },
      }),
    })
    online = true
    await made.app.signIn!.retry()
    await settle()
    expect(made.fake.lines()).toEqual(OWN_HOME)
  })

  it('goes to the sample chats when a tap on "try again" gets through and the sign-in turns out to be gone', async () => {
    let online = false
    const made = await world({
      signedIn: true,
      wrap: account => ({
        ...account,
        restore: async () => {
          if (!online) throw new Error('offline')
          return account.restore()
        },
      }),
    })
    expect(made.fake.lines()).toEqual(OFFLINE)
    made.session.signedIn = false
    online = true
    made.fake.tap()
    await settle()
    expect(made.app.scope()).toBe('sample')
    expect(made.fake.overlay()).toBe('Signed out of Telegram')
    await settle(5_000)
    expect(made.fake.lines()).toEqual(SAMPLE_HOME)
    expect(made.app.signIn!.view().step).toBe('phone')
  })

  it('still draws when the phone cannot read whether a sign-in is kept: sample chats, and the phone page', async () => {
    const made = await world({
      wrap: account => ({
        ...account,
        known: async () => {
          throw new Error('storage unreadable')
        },
      }),
    })
    expect(made.app.scope()).toBe('sample')
    expect(made.fake.lines()).toEqual(SAMPLE_HOME)
    expect(made.phones.length).toBeGreaterThan(0)
  })
})

describe('a sign-in ended from another device', () => {
  const SIGNED_OUT = 'Signed out of Telegram'

  it('takes the user’s chats off the glasses at once, says so there, and shows the sample chats', async () => {
    const made = await world({ signedIn: true })
    expect(made.app.scope()).toBe('telegram')
    made.account.endElsewhere()
    await settle(100)
    expect(made.app.scope()).toBe('sample')
    expect(made.fake.overlay()).toBe(SIGNED_OUT)
    await settle(5_000)
    expect(made.fake.overlay()).toBe('')
    expect(made.fake.lines()).toEqual(SAMPLE_HOME)
    expect(made.app.signIn!.view().step).toBe('phone')
  })

  it('says so on the glasses too when the sign-in turns out to be gone at launch', async () => {
    const made = await world({
      signedIn: true,
      wrap: account => ({ ...account, restore: async () => null }),
    })
    expect(made.app.scope()).toBe('sample')
    expect(made.fake.overlay()).toBe(SIGNED_OUT)
  })

  it('says nothing of the kind when the user signs out on the phone', async () => {
    const made = await world({ signedIn: true })
    await made.app.signIn!.signOut()
    await settle(100)
    expect(made.app.scope()).toBe('sample')
    expect(made.fake.overlay()).toBe('')
  })

  it('S5: drops a reply that was waiting for its tap, so nothing meant for the user’s chat can be sent afterwards', async () => {
    const made = await world({ signedIn: true })
    await made.app.inbox()!.pick(['anna'])
    await settle()
    made.fake.tap()
    await settle()
    made.fake.tap()
    await settle()
    made.account.endElsewhere()
    await settle(5_000)
    made.fake.tap()
    await settle()
    expect(made.own.sent()).toEqual([])
  })
})

describe('the calendar', () => {
  const connectGoogle = async (app: Awaited<ReturnType<typeof world>>['app']) => {
    await app.connect!.begin()
    await app.connect!.code(DEMO_PAIR_CODE)
    await settle()
  }

  it('is the sample calendar with the sample chats, so the next meeting shows without any sign-in', async () => {
    const { fake } = await world({ calendar: 'sample only' })
    expect(fake.lines()[0]).toMatch(/^Sample chats, next .* Design review$/)
  })

  it('A8: is not on the glasses with the user’s own chats until Google is connected', async () => {
    const made = await world({ signedIn: true, calendar: 'not connected' })
    expect(made.app.scope()).toBe('telegram')
    expect(made.fake.lines()).toEqual(OWN_HOME)
  })

  it('comes onto the glasses when the user connects Google on the phone, and goes when they disconnect', async () => {
    const made = await world({ signedIn: true, calendar: 'not connected' })
    await connectGoogle(made.app)
    expect(made.fake.lines()[0]).toMatch(/^Next: .* Design review$/)
    await made.app.connect!.disconnect()
    await settle()
    expect(made.fake.lines()).toEqual(OWN_HOME)
  })

  it('still says the chats are samples when Google is connected and Telegram is not', async () => {
    const made = await world({ calendar: 'connected' })
    expect(made.app.scope()).toBe('sample')
    expect(made.fake.lines()[0]).toMatch(/^Sample chats, next .* Design review$/)
    expect(made.app.connect!.view().step).toBe('on')
  })

  it('leaves the user on the screen they are on when Google is connected or disconnected: no reply in the making is lost', async () => {
    const made = await world({ calendar: 'connected' })
    made.fake.tap()
    await settle()
    made.fake.tap()
    await settle()
    expect(made.fake.lines()[0]).toBe('To Anna')
    await made.app.connect!.disconnect()
    await settle()
    expect(made.fake.lines()[0]).toBe('To Anna')
    await connectGoogle(made.app)
    expect(made.fake.lines()[0]).toBe('To Anna')
  })

  it('A5: takes a calendar anew whenever the Google sign-in changes, also when one account replaces another at once', async () => {
    const taken: number[] = []
    const google = { connected: true }
    const account = demoCalendarAccount(google)
    const life = new Lifetime()
    const fake = fakeBridge()
    await startApp({
      life,
      display: display(life, fake.bridge),
      store: createStore([memoryPlace()]),
      sample: { messenger: demoMessenger(() => 1_700_000_000_000), picks: DEMO_PICKS },
      calendar: {
        sample: demoCalendar(),
        own: {
          account,
          calendar: () => {
            taken.push(taken.length)
            return demoCalendar()
          },
        },
      },
    })
    await settle()
    expect(taken).toHaveLength(1)
    void account.signOut()
    await account.begin()
    await account.finish(DEMO_PAIR_CODE, new AbortController().signal)
    await settle()
    expect(taken.length).toBeGreaterThan(1)
  })

  it('keeps the user where their chats are when Google is connected: the same account, its picks kept', async () => {
    const made = await world({ signedIn: true, calendar: 'not connected' })
    await made.app.inbox()!.pick(['anna'])
    await settle()
    await connectGoogle(made.app)
    expect(made.app.scope()).toBe('telegram')
    expect(made.fake.lines().slice(1)).toEqual(['> Anna (2)'])
  })
})

describe('chat summaries', () => {
  const told = () => vi.fn<Summarizer['summarize']>(async (about, more) => `${about} ${more}`.trim())
  const keeping = () => storeOver([memoryPlace()]).summaries

  it('A8: are not there at all in a build that cannot summarise', async () => {
    const { app } = await world()
    expect(app.summaries()).toBeNull()
  })

  it('G5: are off after sign-in until the user turns them on: no chat is given to the summariser', async () => {
    const summarize = told()
    const { app, signIn } = await world({ summarize, kept: keeping() })
    await signIn()
    expect(app.summaries()!.on).toBe(false)
    expect(summarize).not.toHaveBeenCalled()
  })

  it('once on, give the newest message of each chat on the glasses to the summariser, and of no chat that is not on them', async () => {
    const summarize = told()
    const { app, signIn } = await world({ summarize, kept: keeping() })
    await signIn()
    await app.inbox()!.pick(['anna', 'sam'])
    await app.summaries()!.turn(true)
    await settle()
    expect(summarize.mock.calls.map(call => call[1].split(':')[0]).sort()).toEqual(['Anna', 'Sam'])
    expect(app.summaries()!.about('anna')).toContain('Anna:')
    expect(app.summaries()!.about('launch')).toBe('')
  })

  it('S1: drop the summary of a chat the user takes off the glasses', async () => {
    const summarize = told()
    const kept = keeping()
    const { app, signIn } = await world({ summarize, kept })
    await signIn()
    await app.inbox()!.pick(['anna', 'sam'])
    await app.summaries()!.turn(true)
    await settle()
    await app.inbox()!.pick(['sam'])
    await settle()
    expect(app.summaries()!.about('anna')).toBe('')
    expect(await kept.load()).not.toContain('anna')
    expect(await kept.load()).toContain('sam')
  })

  it('summarise a new message when it arrives', async () => {
    const summarize = told()
    const { app, signIn, own } = await world({ summarize, kept: keeping() })
    await signIn()
    await app.inbox()!.pick(['sam'])
    await app.summaries()!.turn(true)
    await settle()
    own.arrive('sam', 'Sam', 'The kayak is on the roof')
    await settle(61_000)
    expect(summarize).toHaveBeenLastCalledWith(expect.any(String), 'Sam: The kayak is on the roof', expect.anything())
  })

  it('S1: delete an account’s summaries from the phone when it signs out, and keep the setting', async () => {
    const summarize = told()
    const kept = keeping()
    const { app, signIn } = await world({ summarize, kept })
    await signIn()
    await app.inbox()!.pick(['sam'])
    await app.summaries()!.turn(true)
    await settle()
    expect(await kept.load()).toContain('Sam: Thanks for yesterday.')
    await app.signIn!.signOut()
    await settle()
    expect(app.scope()).toBe('sample')
    expect(await kept.load()).not.toContain(`telegram:${DEMO_WHO.id}`)
    expect(app.summaries()!.on).toBe(true)
    expect(JSON.parse((await kept.load())!).owner).toBe('sample')
  })

  it('S1: delete them too when the sign-in is ended from another device', async () => {
    const summarize = told()
    const kept = keeping()
    const { app, signIn, account } = await world({ summarize, kept })
    await signIn()
    await app.summaries()!.turn(true)
    await settle()
    account.endElsewhere()
    await settle()
    expect(app.scope()).toBe('sample')
    expect(await kept.load()).not.toContain(`telegram:${DEMO_WHO.id}`)
  })

  it('S1: delete them at the next launch when the sign-in was ended while the app was closed', async () => {
    const summarize = told()
    const kept = keeping()
    const first = await world({ summarize, kept })
    await first.signIn()
    await first.app.inbox()!.pick(['sam'])
    await first.app.summaries()!.turn(true)
    await settle()
    expect(await kept.load()).toContain('Sam: Thanks for yesterday.')
    first.life.end()
    const second = await world({ summarize, kept, store: first.store, signedIn: false })
    expect(second.app.scope()).toBe('sample')
    expect(await kept.load()).not.toContain(`telegram:${DEMO_WHO.id}`)
    expect(await kept.load()).not.toContain('Sam: Thanks for yesterday.')
  })
})
