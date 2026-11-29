import { Lifetime, memoryPlace } from 'earshot'
import { tl } from '@mtcute/core'
import { describe, expect, it, vi } from 'vitest'
import { accountContract } from '../account.contract.ts'
import { SignInError, TroubleError } from '../messenger.ts'
import { storeOver } from '../store.ts'
import { accountOver, type AuthClientLike, type SessionPlace } from './account.ts'

const PHONE = '+15550100199'
const CODE = '24680'
const PASSWORD = 'correct horse'
const NAME = 'Anna Lee'
const ME = { id: 4242, displayName: NAME }
const live = () => new AbortController().signal
const turn = () => new Promise<void>(resolve => setTimeout(resolve, 0))
const refuse = (text: string): never => {
  throw new tl.RpcError(400, text as never)
}

function telegramSide(twoStep: boolean) {
  const sessions = new Set<string>()
  let issued = 0
  const client = (): AuthClientLike & { loops: number; drops: number; sentBy: string } => {
    let session: string | null = null
    let codeFor: string | null = null
    let passwordDue = false
    const open = () => {
      session = `session-${++issued}`
      sessions.add(session)
      return ME
    }
    const self = {
      sentBy: 'app',
      loops: 0,
      drops: 0,
      drop: async () => {
        self.drops++
        session = null
      },
      sendCode: async ({ phone }: { phone: string }) => {
        if (phone !== PHONE) refuse('PHONE_NUMBER_INVALID')
        codeFor = phone
        return { phoneCodeHash: 'hash-1', type: self.sentBy }
      },
      signIn: async ({ phone, phoneCodeHash, phoneCode }: { phone: string; phoneCodeHash: string; phoneCode: string }) => {
        if (codeFor !== phone || phoneCodeHash !== 'hash-1') refuse('PHONE_CODE_EXPIRED')
        if (phoneCode !== CODE) refuse('PHONE_CODE_INVALID')
        if (!twoStep) return open()
        passwordDue = true
        return refuse('SESSION_PASSWORD_NEEDED')
      },
      checkPassword: async (password: string) => {
        if (!passwordDue || password !== PASSWORD) refuse('PASSWORD_HASH_INVALID')
        return open()
      },
      logOut: async () => {
        if (session) sessions.delete(session)
        session = null
      },
      getMe: async () => (session && sessions.has(session) ? ME : refuse('AUTH_KEY_UNREGISTERED')),
      exportSession: async () => session ?? refuse('AUTH_KEY_UNREGISTERED'),
      importSession: async (saved: string) => void (session = saved),
      startUpdatesLoop: async () => void self.loops++,
    }
    return self
  }
  return { client, revokeAll: () => sessions.clear(), open: () => sessions.size }
}

function world(twoStep: boolean) {
  const side = telegramSide(twoStep)
  let saved: string | null = null
  const place: SessionPlace = { load: async () => saved, save: async session => void (saved = session) }
  const first = side.client()
  return { side, place, first, saved: () => saved, account: accountOver(new Lifetime(), first, place) }
}

for (const twoStep of [false, true]) {
  accountContract(`the Telegram account${twoStep ? ' with a password' : ''}, over a stand-in client`, async () => {
    const made = world(twoStep)
    return {
      account: made.account,
      endElsewhere: async () => {
        made.side.revokeAll()
        made.account.ended(made.account.era())
        await turn()
      },
      again: () => accountOver(new Lifetime(), made.side.client(), made.place),
      phone: PHONE,
      badPhone: '12',
      code: CODE,
      badCode: '00000',
      password: twoStep ? PASSWORD : null,
      badPassword: 'wrong',
    }
  })
}

describe('the Telegram account', () => {
  it('says where Telegram sent the code (measured on the G2: the page named no place, and no code was found)', async () => {
    const places: [string, string][] = [
      ['app', 'app'],
      ['sms', 'sms'],
      ['sms_phrase', 'sms'],
      ['call', 'call'],
      ['flash_call', 'missed_call'],
      ['missed_call', 'missed_call'],
      ['email', 'email'],
      ['firebase', 'other'],
    ]
    for (const [type, code] of places) {
      const made = world(false)
      made.first.sentBy = type
      expect([type, await made.account.askCode(PHONE, live())]).toEqual([type, { code }])
    }
  })

  it("names Telegram's refusal, instead of saying it could not be reached", async () => {
    const made = world(false)
    made.first.sendCode = async () => refuse('API_ID_INVALID')
    const error = await made.account.askCode(PHONE, live()).catch((thrown: unknown) => thrown)
    expect(error).toBeInstanceOf(SignInError)
    expect([(error as SignInError).problem, (error as SignInError).detail]).toEqual(['refused', 'API_ID_INVALID'])
  })

  it('says how long Telegram asks to wait', async () => {
    const made = world(false)
    made.first.sendCode = async () => {
      throw Object.assign(new tl.RpcError(420, 'FLOOD_WAIT_%d'), { seconds: 7200 })
    }
    const error = await made.account.askCode(PHONE, live()).catch((thrown: unknown) => thrown)
    expect([(error as SignInError).problem, (error as SignInError).detail]).toEqual(['wait', '7200'])
  })

  it('keeps the sign-in on the phone, and starts listening for messages once in', async () => {
    const made = world(false)
    await made.account.askCode(PHONE, live())
    expect(await made.account.giveCode(CODE, live())).toEqual({ id: '4242', name: NAME })
    expect(made.saved()).toMatch(/^session-/)
    expect(made.first.loops).toBe(1)
  })

  it('forgets a sign-in that was ended from another device, and is signed out', async () => {
    const made = world(false)
    await made.account.askCode(PHONE, live())
    await made.account.giveCode(CODE, live())
    made.side.revokeAll()
    expect(await accountOver(new Lifetime(), made.side.client(), made.place).restore()).toBeNull()
    expect(made.saved()).toBeNull()
  })

  it('A5: ends the session again when the user left the attempt while Telegram was answering', async () => {
    const made = world(false)
    const signIn = made.first.signIn
    let answer = () => {}
    made.first.signIn = async params => {
      await new Promise<void>(resolve => (answer = resolve))
      return signIn(params)
    }
    await made.account.askCode(PHONE, live())
    const left = new AbortController()
    const attempt = made.account.giveCode(CODE, left.signal).catch(() => 'left')
    left.abort()
    answer()
    expect(await attempt).toBe('left')
    expect(made.saved()).toBeNull()
    expect(made.side.open()).toBe(0)
    expect(made.first.loops).toBe(0)
  })

  it.each(['exportSession', 'startUpdatesLoop'] as const)(
    'A5: keeps nothing when the user leaves while %s is still running',
    async step => {
      const made = world(false)
      const real = made.first[step].bind(made.first)
      let answer = () => {}
      made.first[step] = (async () => {
        await new Promise<void>(resolve => (answer = resolve))
        return real()
      }) as never
      await made.account.askCode(PHONE, live())
      const left = new AbortController()
      const attempt = made.account.giveCode(CODE, left.signal).catch(() => 'left')
      await Promise.resolve()
      await new Promise(resolve => setTimeout(resolve, 0))
      left.abort()
      answer()
      expect(await attempt).toBe('left')
      expect(made.saved()).toBeNull()
      expect(made.side.open()).toBe(0)
    },
  )

  it('A5: keeps nothing when the user leaves while the sign-in is being stored', async () => {
    const side = telegramSide(false)
    let saved: string | null = null
    let stored = () => {}
    const place: SessionPlace = {
      load: async () => saved,
      save: async session => {
        if (session !== null) await new Promise<void>(resolve => (stored = resolve))
        saved = session
      },
    }
    const account = accountOver(new Lifetime(), side.client(), place)
    await account.askCode(PHONE, live())
    const left = new AbortController()
    const attempt = account.giveCode(CODE, left.signal).catch(() => 'left')
    await new Promise(resolve => setTimeout(resolve, 0))
    left.abort()
    stored()
    expect(await attempt).toBe('left')
    expect(saved).toBeNull()
    expect(side.open()).toBe(0)
  })

  it('counts as signed out when Telegram ended the session, even if the phone could not forget it', async () => {
    const side = telegramSide(false)
    let saved: string | null = null
    let broken = false
    const place: SessionPlace = {
      load: async () => saved,
      save: async session => {
        if (broken) throw new Error('storage is full')
        saved = session
      },
    }
    const account = accountOver(new Lifetime(), side.client(), place)
    await account.askCode(PHONE, live())
    await account.giveCode(CODE, live())
    broken = true
    expect(await account.signOut()).toBe('told')
    broken = false
    expect(await accountOver(new Lifetime(), side.client(), place).restore()).toBeNull()
  })

  it.each(['exportSession', 'startUpdatesLoop'] as const)(
    'leaves nobody signed in when %s fails after Telegram took the code',
    async step => {
      const made = world(false)
      made.first[step] = (async () => refuse('NETWORK_DOWN')) as never
      await made.account.askCode(PHONE, live())
      const failed = await made.account.giveCode(CODE, live()).catch(error => error)
      expect(failed).toBeInstanceOf(SignInError)
      expect(failed.problem).toBe('other')
      expect(made.saved()).toBeNull()
      expect(made.side.open()).toBe(0)
    },
  )

  it('S5: says the user is signed in when a failed sign-in could not be undone, since the sign-in is still there', async () => {
    const side = telegramSide(false)
    let saved: string | null = null
    let stuck = false
    const place: SessionPlace = {
      load: async () => saved,
      save: async session => {
        if (stuck && session === null) throw new Error('storage is full')
        saved = session
      },
    }
    const first = side.client()
    first.startUpdatesLoop = async () => refuse('NETWORK_DOWN')
    first.logOut = async () => refuse('NETWORK_DOWN')
    const account = accountOver(new Lifetime(), first, place)
    await account.askCode(PHONE, live())
    stuck = true
    expect(await account.giveCode(CODE, live())).toEqual({ id: '4242', name: NAME })
    expect(saved).toMatch(/^session-/)
  })

  it('S5: answers with the signed-in user, not silence, when an attempt the user left could not be undone', async () => {
    const side = telegramSide(false)
    let saved: string | null = null
    let stuck = false
    const place: SessionPlace = {
      load: async () => saved,
      save: async session => {
        if (stuck && session === null) throw new Error('storage is full')
        saved = session
      },
    }
    const first = side.client()
    first.logOut = async () => refuse('NETWORK_DOWN')
    let answer = () => {}
    const start = first.startUpdatesLoop.bind(first)
    first.startUpdatesLoop = async () => {
      await new Promise<void>(resolve => (answer = resolve))
      return start()
    }
    const account = accountOver(new Lifetime(), first, place)
    await account.askCode(PHONE, live())
    const left = new AbortController()
    const attempt = account.giveCode(CODE, left.signal)
    await new Promise(resolve => setTimeout(resolve, 0))
    stuck = true
    left.abort()
    answer()
    expect(await attempt).toEqual({ id: '4242', name: NAME })
  })

  it('A5: undoes the sign-in when the user leaves and the step that was running then fails', async () => {
    const made = world(false)
    let fail = () => {}
    made.first.startUpdatesLoop = () => new Promise<void>((_, reject) => (fail = () => reject(new Error('socket closed'))))
    await made.account.askCode(PHONE, live())
    const left = new AbortController()
    const attempt = made.account.giveCode(CODE, left.signal).catch(() => 'left')
    await new Promise(resolve => setTimeout(resolve, 0))
    left.abort()
    fail()
    expect(await attempt).toBe('left')
    expect(made.saved()).toBeNull()
    expect(made.side.open()).toBe(0)
  })

  it('signs the user in when Telegram needs no code for this number', async () => {
    const made = world(false)
    made.first.sendCode = async () => ME
    made.first.exportSession = async () => 'session-direct'
    expect(await made.account.askCode(PHONE, live())).toEqual({ id: '4242', name: NAME })
    expect(made.saved()).not.toBeNull()
    expect(made.first.loops).toBe(1)
  })

  it('A4: drops the signed-in connection when sign-out could not tell Telegram, so nothing keeps listening', async () => {
    const made = world(false)
    await made.account.askCode(PHONE, live())
    await made.account.giveCode(CODE, live())
    made.first.logOut = async () => refuse('NETWORK_DOWN')
    expect(await made.account.signOut()).toBe('untold')
    expect(made.first.drops).toBe(1)
    await expect(made.first.getMe()).rejects.toThrow()
  })

  it('keeps the connection, now signed out, when Telegram ended the session itself', async () => {
    const made = world(false)
    await made.account.askCode(PHONE, live())
    await made.account.giveCode(CODE, live())
    expect(await made.account.signOut()).toBe('told')
    expect(made.first.drops).toBe(0)
  })

  it('A4: drops the signed-in connection when an undone sign-in could not be ended at Telegram', async () => {
    const made = world(false)
    made.first.startUpdatesLoop = async () => refuse('NETWORK_DOWN')
    made.first.logOut = async () => refuse('NETWORK_DOWN')
    await made.account.askCode(PHONE, live())
    await made.account.giveCode(CODE, live()).catch(() => {})
    expect(made.saved()).toBeNull()
    expect(made.first.drops).toBe(1)
  })

  it('says Telegram was not told when sign-out cannot reach it, with the sign-in already gone from the phone', async () => {
    const made = world(false)
    await made.account.askCode(PHONE, live())
    await made.account.giveCode(CODE, live())
    made.first.logOut = async () => refuse('NETWORK_DOWN')
    expect(await made.account.signOut()).toBe('untold')
    expect(made.saved()).toBeNull()
  })

  it('does not claim a sign-out when the sign-in could not be removed from the phone and Telegram could not be told', async () => {
    const side = telegramSide(false)
    let saved: string | null = null
    let broken = false
    const place: SessionPlace = {
      load: async () => saved,
      save: async session => {
        if (broken) throw new Error('storage is full')
        saved = session
      },
    }
    const first = side.client()
    const account = accountOver(new Lifetime(), first, place)
    await account.askCode(PHONE, live())
    await account.giveCode(CODE, live())
    broken = true
    first.logOut = async () => refuse('NETWORK_DOWN')
    await expect(account.signOut()).rejects.toThrow()
    expect(await accountOver(new Lifetime(), side.client(), place).restore()).toEqual({ id: '4242', name: NAME })
  })

  it('S4: tells the user what is wrong without passing on Telegram’s own error', async () => {
    const made = world(false)
    const failed = await made.account.askCode('12', live()).catch(error => error)
    expect(failed).toBeInstanceOf(SignInError)
    expect(String(failed.message)).toBe('phone')
  })

  it('A4: writes no sign-in once the app has ended', async () => {
    const side = telegramSide(false)
    let saved: string | null = null
    const life = new Lifetime()
    const account = accountOver(life, side.client(), { load: async () => saved, save: async session => void (saved = session) })
    await account.askCode(PHONE, live())
    life.end()
    await account.giveCode(CODE, live()).catch(() => {})
    expect(saved).toBeNull()
  })

  it('forgets a sign-in Telegram ended while the app was running, and drops its connection so nothing keeps asking under it', async () => {
    const made = world(false)
    await made.account.askCode(PHONE, live())
    await made.account.giveCode(CODE, live())
    let told = 0
    made.account.onEnded(() => told++)
    made.side.revokeAll()
    made.account.ended(made.account.era())
    await turn()
    expect(told).toBe(1)
    expect(made.saved()).toBeNull()
    expect(made.first.drops).toBe(1)
  })

  it('A5: does not end a new sign-in on a late answer to a call made under an earlier one', async () => {
    const made = world(false)
    await made.account.askCode(PHONE, live())
    await made.account.giveCode(CODE, live())
    const earlier = made.account.era()
    await made.account.signOut()
    await made.account.askCode(PHONE, live())
    await made.account.giveCode(CODE, live())
    let told = 0
    made.account.onEnded(() => told++)
    made.account.ended(earlier)
    await turn()
    expect(told).toBe(0)
    expect(made.saved()).toMatch(/^session-/)
    expect(made.first.drops).toBe(0)
  })

  it('notices an ended sign-in after a launch that restored it', async () => {
    const made = world(false)
    await made.account.askCode(PHONE, live())
    await made.account.giveCode(CODE, live())
    const next = accountOver(new Lifetime(), made.side.client(), made.place)
    await next.restore()
    let told = 0
    next.onEnded(() => told++)
    next.ended(next.era())
    await turn()
    expect(told).toBe(1)
    expect(made.saved()).toBeNull()
  })

  it('is not ended before anyone signed in', async () => {
    const made = world(false)
    let told = 0
    made.account.onEnded(() => told++)
    made.account.ended(made.account.era())
    await turn()
    expect(told).toBe(0)
    expect(made.first.drops).toBe(0)
  })

  it('gives up asking for a code when Telegram does not answer in fifteen seconds, so the user can try again', async () => {
    vi.useFakeTimers()
    try {
      const made = world(false)
      const sendCode = made.first.sendCode
      made.first.sendCode = () => new Promise(() => {})
      const asking = made.account.askCode(PHONE, live()).catch((error: unknown) => error)
      await vi.advanceTimersByTimeAsync(15_000)
      expect(await asking).toMatchObject({ problem: 'other' })
      made.first.sendCode = sendCode
      expect(await made.account.askCode(PHONE, live())).toEqual({ code: 'app' })
      expect(await made.account.giveCode(CODE, live())).toEqual({ id: '4242', name: NAME })
    } finally {
      vi.useRealTimers()
    }
  })

  it('A4: stops asking for a code at the limit, and when the user leaves, so two requests for a code never overlap', async () => {
    vi.useFakeTimers()
    try {
      const made = world(false)
      const given: AbortSignal[] = []
      made.first.sendCode = ({ abortSignal }) => {
        given.push(abortSignal)
        return new Promise(() => {})
      }
      void made.account.askCode(PHONE, live()).catch(() => {})
      await vi.advanceTimersByTimeAsync(14_999)
      expect(given[0].aborted).toBe(false)
      await vi.advanceTimersByTimeAsync(1)
      expect(given[0].aborted).toBe(true)
      const left = new AbortController()
      void made.account.askCode(PHONE, left.signal).catch(() => {})
      await vi.advanceTimersByTimeAsync(0)
      expect(given[1].aborted).toBe(false)
      left.abort()
      expect(given[1].aborted).toBe(true)
    } finally {
      vi.useRealTimers()
    }
  })

  it('gives up restoring a sign-in when Telegram does not answer in fifteen seconds, and keeps the sign-in for the next try', async () => {
    vi.useFakeTimers()
    try {
      const made = world(false)
      await made.account.askCode(PHONE, live())
      await made.account.giveCode(CODE, live())
      const silent = made.side.client()
      let answer = () => {}
      const getMe = silent.getMe
      silent.getMe = () => new Promise(resolve => (answer = () => resolve(getMe())))
      const restoring = accountOver(new Lifetime(), silent, made.place)
        .restore()
        .catch((error: unknown) => error)
      await vi.advanceTimersByTimeAsync(14_999)
      expect(silent.loops).toBe(0)
      await vi.advanceTimersByTimeAsync(1)
      const failure = await restoring
      expect(failure).toBeInstanceOf(TroubleError)
      expect((failure as TroubleError).trouble).toEqual({ kind: 'unreachable' })
      expect(made.saved()).toMatch(/^session-/)
      answer()
      await vi.advanceTimersByTimeAsync(0)
      expect(silent.loops).toBe(0)
    } finally {
      vi.useRealTimers()
    }
  })

  it('A4: asks Telegram nothing more for a launch once the app has ended', async () => {
    const made = world(false)
    await made.account.askCode(PHONE, live())
    await made.account.giveCode(CODE, live())
    const next = made.side.client()
    let imported = () => {}
    let asked = 0
    const getMe = next.getMe
    next.importSession = () => new Promise<void>(resolve => (imported = resolve))
    next.getMe = async () => {
      asked++
      return getMe()
    }
    const life = new Lifetime()
    const restoring = accountOver(life, next, made.place)
      .restore()
      .catch(() => 'ended')
    await turn()
    life.end()
    imported()
    expect(await restoring).toBe('ended')
    await turn()
    expect(asked).toBe(0)
    expect(next.loops).toBe(0)
  })

  it('S3: keeps trying to remove an ended sign-in the phone could not forget, and does not count it as a sign-in meanwhile', async () => {
    const made = world(false)
    await made.account.askCode(PHONE, live())
    await made.account.giveCode(CODE, live())
    const save = made.place.save
    made.place.save = async () => {
      throw new Error('the store is full')
    }
    let told = 0
    made.account.onEnded(() => told++)
    made.side.revokeAll()
    made.account.ended(made.account.era())
    await turn()
    expect(told).toBe(1)
    expect(made.saved()).toMatch(/^session-/)
    expect(await made.account.known()).toBe(false)
    expect(await made.account.restore()).toBeNull()
    made.place.save = save
    expect(await made.account.known()).toBe(false)
    expect(made.saved()).toBeNull()
  })

  it('keeps a new sign-in made while the ended one could not be removed', async () => {
    const made = world(false)
    await made.account.askCode(PHONE, live())
    await made.account.giveCode(CODE, live())
    const save = made.place.save
    made.place.save = async () => {
      throw new Error('the store is full')
    }
    made.account.ended(made.account.era())
    await turn()
    made.place.save = save
    await made.account.askCode(PHONE, live())
    await made.account.giveCode(CODE, live())
    expect(await made.account.known()).toBe(true)
    expect(made.saved()).toMatch(/^session-/)
  })

  it.each(['succeeds', 'fails'] as const)(
    'A5: keeps a sign-in made while an ended one was still being forgotten, with its own connection, when that forgetting %s late',
    async outcome => {
      const made = world(false)
      await made.account.askCode(PHONE, live())
      await made.account.giveCode(CODE, live())
      const save = made.place.save
      let settle = () => {}
      made.place.save = () =>
        new Promise<void>((resolve, reject) => {
          settle = outcome === 'succeeds' ? () => void save(null).then(resolve) : () => reject(new Error('the store is full'))
        })
      made.account.ended(made.account.era())
      await turn()
      expect(made.first.drops).toBe(1)
      made.place.save = save
      await made.account.askCode(PHONE, live())
      const entering = made.account.giveCode(CODE, live())
      await turn()
      let told = 0
      made.account.onEnded(() => told++)
      settle()
      expect(await entering).toEqual({ id: '4242', name: NAME })
      await turn()
      expect(made.first.drops).toBe(1)
      expect(told).toBe(0)
      expect(await made.account.known()).toBe(true)
      expect(made.saved()).toMatch(/^session-/)
    },
  )

  it('A4: leaves no failure unheard when the app ends while an ended sign-in is still being forgotten and its connection dropped', async () => {
    const made = world(false)
    await made.account.askCode(PHONE, live())
    await made.account.giveCode(CODE, live())
    const next = made.side.client()
    next.drop = () => new Promise(() => {})
    const life = new Lifetime()
    const account = accountOver(life, next, { load: made.place.load, save: () => new Promise(() => {}) })
    await account.restore()
    const unheard: unknown[] = []
    const hear = (reason: unknown) => void unheard.push(reason)
    process.on('unhandledRejection', hear)
    try {
      account.ended(account.era())
      await turn()
      life.end()
      await new Promise(resolve => setTimeout(resolve, 20))
    } finally {
      process.off('unhandledRejection', hear)
    }
    expect(unheard).toEqual([])
  })

  it('tells listeners at once that the sign-in ended, also when a sign-out the user starts next fails on every side', async () => {
    const made = world(false)
    await made.account.askCode(PHONE, live())
    await made.account.giveCode(CODE, live())
    const save = made.place.save
    let fail = () => {}
    made.place.save = session =>
      session === null ? new Promise<void>((_, reject) => (fail = () => reject(new Error('full')))) : save(session)
    made.first.logOut = async () => refuse('AUTH_KEY_UNREGISTERED')
    let told = 0
    made.account.onEnded(() => told++)
    made.account.ended(made.account.era())
    expect(told).toBe(1)
    const leaving = made.account.signOut().catch((error: unknown) => error)
    await turn()
    fail()
    await turn()
    fail()
    expect(await leaving).toBeInstanceOf(SignInError)
    expect(told).toBe(1)
    expect(await Promise.race([made.account.known(), turn().then(() => 'waiting')])).toBe('waiting')
    made.place.save = save
    fail()
    expect(await made.account.known()).toBe(false)
  })

  it('S3: keeps a new sign-in when one copy of the ended one could not be removed and the other is removed late', async () => {
    const side = telegramSide(false)
    const even = memoryPlace()
    const web = memoryPlace()
    const held: (() => void)[] = []
    let holding = false
    let webWrites = true
    const { sessions } = storeOver([
      {
        read: key => even.read(key),
        write: async (key, text) => {
          if (holding) await new Promise<void>(resolve => held.push(resolve))
          return even.write(key, text)
        },
      },
      { read: key => web.read(key), write: (key, text) => (webWrites ? web.write(key, text) : Promise.reject(new Error('unwritable'))) },
    ])
    const account = accountOver(new Lifetime(), side.client(), sessions)
    await account.askCode(PHONE, live())
    await account.giveCode(CODE, live())
    webWrites = false
    holding = true
    account.ended(account.era())
    await turn()
    holding = false
    await account.askCode(PHONE, live())
    const entering = account.giveCode(CODE, live())
    await turn()
    for (const release of held) release()
    expect(await entering).toEqual({ id: '4242', name: NAME })
    await turn()
    expect(await account.known()).toBe(true)
    expect(await sessions.load()).toMatch(/^session-/)
  })

  it('A4: writes nothing more to the phone once the app has ended, also what was waiting its turn', async () => {
    const made = world(false)
    await made.account.askCode(PHONE, live())
    const save = made.place.save
    const written: (string | null)[] = []
    let first = () => {}
    made.place.save = async session => {
      written.push(session)
      if (written.length === 1) await new Promise<void>(resolve => (first = resolve))
      return save(session)
    }
    const life = new Lifetime()
    const account = accountOver(life, made.first, made.place)
    await account.askCode(PHONE, live())
    void account.giveCode(CODE, live()).catch(() => {})
    await turn()
    void account.signOut().catch(() => {})
    await turn()
    life.end()
    first()
    await turn()
    expect(written).toHaveLength(1)
  })
})
