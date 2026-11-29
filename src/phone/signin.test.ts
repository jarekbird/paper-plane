import { Lifetime } from 'earshot'
import { describe, expect, it } from 'vitest'
import { DEMO_CODE, DEMO_PASSWORD, DEMO_WHO, demoAccount, type DemoSession } from '../demo/account.ts'
import { SignInError, type Account, type Who } from '../messenger.ts'
import { SignIn } from './signin.ts'

const PHONE = '+1 555 010 0199'
const DEMO_NAME = DEMO_WHO.name

function world(options: { twoStep?: boolean; signedIn?: boolean; wrap?: (account: Account) => Account } = {}) {
  const session: DemoSession = { signedIn: options.signedIn ?? false }
  const life = new Lifetime()
  const changes: (Who | null)[] = []
  const account = demoAccount(session, options.twoStep)
  const signIn = new SignIn(life, options.wrap ? options.wrap(account) : account, who => void changes.push(who))
  return { signIn, session, life, changes }
}

describe('signing in on the phone', () => {
  it('asks for the number first when nobody is signed in', async () => {
    const { signIn } = world()
    expect(signIn.view().step).toBe('checking')
    expect(await signIn.start()).toBeNull()
    expect(signIn.view()).toMatchObject({ step: 'phone', busy: false, problem: null, name: null })
  })

  it('goes from the number to the code to signed in, and says who', async () => {
    const { signIn, changes } = world()
    await signIn.start()
    await signIn.phone(PHONE)
    expect(signIn.view().step).toBe('code')
    await signIn.code(DEMO_CODE)
    expect(signIn.view()).toMatchObject({ step: 'in', busy: false, problem: null, name: DEMO_NAME })
    expect(changes).toEqual([DEMO_WHO])
  })

  it('is signed in straight after the number when Telegram asks for no code', async () => {
    const { signIn, changes } = world({ wrap: account => ({ ...account, askCode: async () => DEMO_WHO }) })
    await signIn.start()
    await signIn.phone(PHONE)
    expect(signIn.view()).toMatchObject({ step: 'in', busy: false, problem: null, name: DEMO_NAME })
    expect(changes).toEqual([DEMO_WHO])
  })

  it('asks for the password of an account that has one', async () => {
    const { signIn, changes } = world({ twoStep: true })
    await signIn.start()
    await signIn.phone(PHONE)
    await signIn.code(DEMO_CODE)
    expect(signIn.view().step).toBe('password')
    expect(changes).toEqual([])
    await signIn.password('wrong')
    expect(signIn.view()).toMatchObject({ step: 'password', problem: 'That password is not right.' })
    await signIn.password(DEMO_PASSWORD)
    expect(signIn.view().step).toBe('in')
    expect(changes).toEqual([DEMO_WHO])
  })

  it('says what is wrong in plain words and stays on the step, so the user can try again', async () => {
    const { signIn } = world()
    await signIn.start()
    await signIn.phone('12')
    expect(signIn.view()).toMatchObject({ step: 'phone', problem: 'Check the number. It needs its country code, like +1.' })
    await signIn.phone(PHONE)
    await signIn.code('00000')
    expect(signIn.view()).toMatchObject({ step: 'code', problem: 'That code is not right.' })
    await signIn.code(DEMO_CODE)
    expect(signIn.view().step).toBe('in')
  })

  it('goes back to the number when the code is no longer good', async () => {
    const { signIn } = world({
      wrap: account => ({
        ...account,
        giveCode: async () => {
          const { SignInError } = await import('../messenger.ts')
          throw new SignInError('expired')
        },
      }),
    })
    await signIn.start()
    await signIn.phone(PHONE)
    await signIn.code(DEMO_CODE)
    expect(signIn.view()).toMatchObject({ step: 'phone', problem: 'That code is no longer good. Ask for a new one.' })
  })

  it('says it could not reach Telegram for a failure it does not know, never the failure’s own text', async () => {
    const { signIn } = world({
      wrap: account => ({
        ...account,
        askCode: async () => {
          throw new Error('socket hang up at 149.154.167.50')
        },
      }),
    })
    await signIn.start()
    await signIn.phone(PHONE)
    expect(signIn.view()).toMatchObject({ step: 'phone', problem: 'Could not reach Telegram. Try again.' })
  })

  it('says where Telegram sent the code (measured on the G2: no code was found, and the page named no place)', async () => {
    const { signIn } = world({
      wrap: account => ({
        ...account,
        askCode: async () => ({ code: 'sms' }),
        giveCode: async () => Promise.reject(new SignInError('code')),
      }),
    })
    await signIn.start()
    await signIn.phone(PHONE)
    expect(signIn.view()).toMatchObject({ step: 'code', sentTo: 'Telegram texted the code to your phone.' })
    await signIn.code('00000')
    expect(signIn.view()).toMatchObject({
      step: 'code',
      problem: 'That code is not right.',
      sentTo: 'Telegram texted the code to your phone.',
    })
  })

  it('says that the code of a missed call is the last digits of the number that called, not something said', async () => {
    const { signIn } = world({ wrap: account => ({ ...account, askCode: async () => ({ code: 'missed_call' }) }) })
    await signIn.start()
    await signIn.phone(PHONE)
    expect(signIn.view().sentTo).toMatch(/last digits of the number that called are the code/)
  })

  it('keeps the number typed when Telegram refuses it, so the user only fixes it', async () => {
    const { signIn } = world()
    await signIn.start()
    await signIn.phone(' 5550100 ')
    expect(signIn.view()).toMatchObject({
      step: 'phone',
      number: '5550100',
      problem: 'Check the number. It needs its country code, like +1.',
    })
  })

  it("names Telegram's refusal by its code, and how long Telegram asks to wait", async () => {
    const refusing = (error: SignInError) => world({ wrap: account => ({ ...account, askCode: async () => Promise.reject(error) }) }).signIn
    const refused = refusing(new SignInError('refused', 'API_ID_INVALID'))
    await refused.start()
    await refused.phone(PHONE)
    expect(refused.view().problem).toBe('Telegram refused this sign-in (API_ID_INVALID).')
    const waits: [string, string][] = [
      ['7200', '2 hours'],
      ['8940', '2 hours 29 minutes'],
      ['8941', '2 hours 30 minutes'],
      ['61', '2 minutes'],
      ['30', '1 minute'],
      ['3600', '1 hour'],
    ]
    for (const [seconds, said] of waits) {
      const waiting = refusing(new SignInError('wait', seconds))
      await waiting.start()
      await waiting.phone(PHONE)
      expect([seconds, waiting.view().problem]).toEqual([seconds, `Telegram asks you to wait ${said} before trying again.`])
    }
  })

  it('takes one answer at a time: a second press while Telegram is asked does nothing', async () => {
    let asked = 0
    const { signIn } = world({
      wrap: account => ({
        ...account,
        askCode: async (phone, signal) => {
          asked++
          return account.askCode(phone, signal)
        },
      }),
    })
    await signIn.start()
    const first = signIn.phone(PHONE)
    expect(signIn.view().busy).toBe(true)
    await signIn.phone(PHONE)
    await first
    expect(asked).toBe(1)
    expect(signIn.view().step).toBe('code')
  })

  it('A5: lets the user go back to the number, and the code they left signs nobody in', async () => {
    let release = () => {}
    const { signIn, changes, session } = world({
      wrap: account => ({
        ...account,
        giveCode: async (code, signal) => {
          await new Promise<void>(resolve => (release = resolve))
          return account.giveCode(code, signal)
        },
      }),
    })
    await signIn.start()
    await signIn.phone(PHONE)
    const checking = signIn.code(DEMO_CODE)
    signIn.another()
    expect(signIn.view()).toMatchObject({ step: 'phone', busy: false, problem: null, name: null })
    release()
    await checking
    expect(signIn.view().step).toBe('phone')
    expect(changes).toEqual([])
    expect(session.signedIn).toBe(false)
  })

  it('S5: shows the user as signed in, with the way out, when the attempt they left signed them in after all', async () => {
    let release = () => {}
    const { signIn, changes } = world({
      wrap: account => ({
        ...account,
        giveCode: async () => {
          await new Promise<void>(resolve => (release = resolve))
          return DEMO_WHO
        },
      }),
    })
    await signIn.start()
    await signIn.phone(PHONE)
    const checking = signIn.code(DEMO_CODE)
    signIn.another()
    release()
    await checking
    expect(signIn.view()).toMatchObject({
      step: 'in',
      busy: false,
      name: DEMO_NAME,
      problem: 'You are signed in: the sign-in you left could not be undone. Sign out if you did not mean to.',
    })
    expect(changes).toEqual([DEMO_WHO])
  })

  it('is signed in at once on the next launch', async () => {
    const { signIn, changes } = world({ signedIn: true })
    expect(await signIn.start()).toEqual(DEMO_WHO)
    expect(signIn.view()).toMatchObject({ step: 'in', name: DEMO_NAME })
    expect(changes).toEqual([])
  })

  it('does not ask a signed-in user for their number when Telegram cannot be reached at launch: it offers to try again', async () => {
    let online = false
    const { signIn, changes } = world({
      signedIn: true,
      wrap: account => ({
        ...account,
        restore: async () => {
          if (!online) throw new Error('offline')
          return account.restore()
        },
      }),
    })
    expect(await signIn.start()).toBeNull()
    expect(signIn.view()).toMatchObject({ step: 'offline', problem: 'Could not reach Telegram. Try again.' })
    await signIn.phone(PHONE)
    expect(signIn.view().step).toBe('offline')
    online = true
    await signIn.retry()
    expect(signIn.view()).toMatchObject({ step: 'in', name: DEMO_NAME })
    expect(changes).toEqual([DEMO_WHO])
  })

  it('tells the app the user is signed out when "Try again" gets through and the sign-in turns out to be gone', async () => {
    let online = false
    const { signIn, changes, session } = world({
      signedIn: true,
      wrap: account => ({
        ...account,
        restore: async () => {
          if (!online) throw new Error('offline')
          return account.restore()
        },
      }),
    })
    await signIn.start()
    session.signedIn = false
    online = true
    await signIn.retry()
    expect(signIn.view()).toMatchObject({ step: 'phone', problem: 'Your Telegram sign-in has ended. Sign in again.' })
    expect(changes).toEqual([null])
  })

  it('says the sign-in has ended when one was kept and Telegram no longer knows it', async () => {
    const { signIn } = world()
    expect(await signIn.start(true)).toBeNull()
    expect(signIn.view()).toMatchObject({ step: 'phone', problem: 'Your Telegram sign-in has ended. Sign in again.' })
  })

  it('tells the app nothing when "Try again" still cannot reach Telegram', async () => {
    const { signIn, changes } = world({
      signedIn: true,
      wrap: account => ({
        ...account,
        restore: async () => {
          throw new Error('offline')
        },
      }),
    })
    await signIn.start()
    await signIn.retry()
    expect(signIn.view().step).toBe('offline')
    expect(changes).toEqual([])
  })

  it('signs out, and asks for the number again', async () => {
    const { signIn, session, changes } = world({ signedIn: true })
    await signIn.start()
    await signIn.signOut()
    expect(session.signedIn).toBe(false)
    expect(signIn.view().step).toBe('phone')
    expect(changes).toEqual([null])
  })

  it('signs out on this phone also when Telegram cannot be told, and says what is left to do', async () => {
    const { signIn, changes } = world({ signedIn: true, wrap: account => ({ ...account, signOut: async () => 'untold' }) })
    await signIn.start()
    await signIn.signOut()
    expect(signIn.view()).toMatchObject({
      step: 'phone',
      problem: 'Signed out on this phone. Telegram could not be told: end this session in Telegram, under Devices.',
    })
    expect(changes).toEqual([null])
  })

  it('S5: does not say signed out when the sign-in could not be removed from the phone', async () => {
    const { signIn, changes } = world({
      signedIn: true,
      wrap: account => ({
        ...account,
        signOut: async () => {
          throw new Error('storage is full')
        },
      }),
    })
    await signIn.start()
    await signIn.signOut()
    expect(signIn.view()).toMatchObject({ step: 'in', name: DEMO_NAME, problem: 'Could not sign out on this phone. Try again.' })
    expect(changes).toEqual([])
  })

  it('A4: changes nothing once the app has ended', async () => {
    const { signIn, life, changes } = world()
    await signIn.start()
    await signIn.phone(PHONE)
    life.end()
    await signIn.code(DEMO_CODE)
    expect(changes).toEqual([])
  })
})

describe('a sign-in ended from another device', () => {
  const ended = () => {
    const session: DemoSession = { signedIn: true }
    const account = demoAccount(session)
    const changes: [Who | null, boolean][] = []
    const signIn = new SignIn(new Lifetime(), account, (who, gone = false) => void changes.push([who, gone]))
    return { account, signIn, changes, session }
  }

  it('asks the user to sign in again, says why, and has the app leave their chats', async () => {
    const { account, signIn, changes } = ended()
    await signIn.start(true)
    account.endElsewhere()
    expect(signIn.view()).toMatchObject({
      step: 'phone',
      busy: false,
      problem: 'Your Telegram sign-in has ended. Sign in again.',
      name: null,
    })
    expect(changes).toEqual([[null, true]])
  })

  it('takes a new sign-in afterwards', async () => {
    const { account, signIn, changes } = ended()
    await signIn.start(true)
    account.endElsewhere()
    await signIn.phone(PHONE)
    await signIn.code(DEMO_CODE)
    expect(signIn.view().step).toBe('in')
    expect(changes.at(-1)).toEqual([DEMO_WHO, false])
  })

  it('A5: leaves a sign-out the user started alone, and does not call it ended', async () => {
    const { account, signIn, changes } = ended()
    await signIn.start(true)
    const leaving = signIn.signOut()
    account.endElsewhere()
    await leaving
    expect(signIn.view()).toMatchObject({ step: 'phone', busy: false, problem: null, name: null })
    expect(changes).toEqual([[null, false]])
  })

  it('A4: is not listened for once the app has ended', async () => {
    const session: DemoSession = { signedIn: true }
    const account = demoAccount(session)
    const life = new Lifetime()
    const changes: (Who | null)[] = []
    const signIn = new SignIn(life, account, who => void changes.push(who))
    await signIn.start(true)
    life.end()
    account.endElsewhere()
    expect(changes).toEqual([])
  })
})
