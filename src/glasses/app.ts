import {
  action,
  boxes,
  cleanText,
  fitText,
  hasGlyph,
  LifetimeEnded,
  LINE_HEIGHT,
  list,
  matchWords,
  SURE_AT,
  oneLine,
  Router,
  SCREEN_HEIGHT,
  SCREEN_WIDTH,
  Shell,
  text,
  wrapText,
  type Action,
  type Agent,
  type Box,
  type Lifetime,
  type NavigatorModel,
  type Question,
  type Screen,
  type Timer,
  type VoiceOptions,
} from 'earshot'
import { hasNew, type Inbox } from '../inbox.ts'
import type { Display } from './display.ts'
import { instructed } from '../instruction.ts'
import type { Diary } from '../agenda.ts'
import type { Calendar, Chat, Meeting, Message, Messenger, Sponsored, Writer } from '../messenger.ts'
import { addressed, commandOf, findNamed, hasCommand, sameWords } from '../names.ts'
import type { Phrases } from '../phrases.ts'
import { quickReplies } from '../replies.ts'
import type { ChatSummaries } from '../summaries.ts'
import { troubleWords } from '../trouble.ts'
import { meetingIn, spanWords, whenWords } from '../when.ts'

export interface Hearing {
  transcribe: VoiceOptions['transcribe']
  model?: VoiceOptions['model']
}

export interface GlassesParts {
  title?: string
  inbox: Inbox
  messenger: Messenger
  phrases: Phrases
  hearing?: Hearing
  writer?: Writer
  diary?: () => Diary | null
  onDiary?: (told: () => void) => () => void
  topics?: ChatSummaries
  now?: () => number
}

interface Added {
  meeting: Meeting
  calendar: Calendar
}

export interface GlassesApp {
  router: Router
  shell: Shell
}

const HISTORY = 6
const DIM = 2
const ROWS = Math.floor(SCREEN_HEIGHT / LINE_HEIGHT) - 2
const UNDO_MS = 5_000
const MINUTE_MS = 60_000
// Where a reply can be meant: on typesafe/jev-1.14 on 2026-11-25 every command tried scored 0.68 or more ("go home" the lowest) and no dictated reply reached 0.6 for a command but one harmless scroll (docs/proof/voice/live.md).
const SURE = 0.6
const REPLY = 'Reply'
const REPLY_LEAD = /^\s*(?:reply|answer|say)\s+/i
const NAMES_A_CHAT = /^\W*(?:message|text|open)\b/i
const REPLY_HERE = 'A reply to send to the chat on screen'
const NOT_A_COMMAND = 'Not a navigation command'
// In a chat, a reply that only mentions another chat scored up to 0.77 for opening it on typesafe/jev-1.14 on 2026-11-28, and a request to go there 0.97 or more (docs/proof/voice/one-call.md).
const NAMED_SURE = 0.9
const BY_WHAT = 'Choosing one chat by what it is about'
const HOME = 'chats'
const PICKER = 'pick-chat'
const LIST_OF_CHATS = 'The list of chats'
const CHATS_TO_CHOOSE = 'A list of chats to choose one from'
// Earshot heads a list's question with the row the cursor is on, in the row's own words, and its "Which one?" (earshot.which) keeps the words of the moment it was made.
const CHAT_ROWS = new Map<string, string | null>([
  [HOME, LIST_OF_CHATS],
  [PICKER, CHATS_TO_CHOOSE],
  ['earshot.which', null],
])
// Earshot's own words for it, "Open chat (show the list)", took "back to the list" for themselves on 2026-11-28 (docs/proof/voice/one-call.md).
const SOME_CHAT = 'Open a chat, not saying which'
const NONE_OF_THESE = { id: 'none', say: 'None of these', role: 'none' as const }
// Tried on typesafe/jev-1.14 on 2026-11-25 (docs/proof/voice/live.md): with this wording the navigator took a dictated reply for a command far less often.
const A_MESSAGE =
  'A message to send to the person in the chat on screen. Choose this when the words are something one would write to a person, or are more than one short command'
const WRITE_MS = 12_000
const LIKED = '👍'
// Earshot's list view keeps 20 px left of its rows for the cursor.
const ROW_WIDTH = SCREEN_WIDTH - 20
const WORDS = {
  title: 'Paper Plane',
  tapToRetry: 'Tap to try again',
  whichChat: 'Which chat?',
  noSuchChat: 'No chat by that name',
  notOnGlasses: 'That chat is not on your glasses',
  nothingUnread: 'Nothing is unread',
  listedChats: 'the chats on the list',
  notRead: 'Could not mark them read',
  noChats: 'Pick your chats on the phone',
  noneYet: 'No chats yet',
  loading: 'Loading…',
  noLoad: 'Could not load this chat',
  noMessages: 'No messages yet',
  tapToReply: 'Tap to reply',
  readOnly: 'Read only',
  sponsored: 'Sponsored',
  tapToSend: 'Tap to send',
  sending: 'Sending…',
  writing: 'Writing it out…',
  notWritten: 'Could not write it out',
  sent: 'Sent',
  keeping: 'Keeping…',
  kept: 'Kept as a draft',
  draftWaiting: 'Your phone already has a draft',
  notKept: 'Could not keep it',
  newestMessage: 'the top message from someone else',
  nothingFromOthers: 'No message from someone else on screen',
  liked: 'Liked',
  alreadyLiked: 'Already liked',
  notLiked: 'Could not like it',
  saved: 'Saved',
  notSaved: 'Could not save it',
  notSent: 'Not sent. Tap to try again',
  undo: 'Sent. Tap to undo',
  undoBoth: 'Sent and added. Tap to undo',
  sentAndAdded: 'Sent and added',
  notAdded: 'Sent. Could not add it to the calendar',
  meetingKept: 'Message taken back. The meeting is still in the calendar',
  tapOrAdd: 'Tap to send. Menu: Send and add',
  noTime: 'No time to add',
  undone: 'Taken back',
  notUndone: 'Could not take it back',
  nothingToUndo: 'Nothing to undo',
  end: 'That is the end',
  start: 'That is the start',
  catchUp: 'Catch up',
  caughtUp: 'Nothing to catch up on',
}

const showable = (words: string) => {
  const shown = cleanText(words).trim()
  return /[\p{L}\p{N}]/u.test(shown) ? shown : ''
}

const MENTIONED = '@ '
const label = (chat: Chat) => `${chat.mentions > 0 ? MENTIONED : ''}${chat.unread > 0 ? `${chat.title} (${chat.unread})` : chat.title}`

const line = (chat: Chat | undefined, message: Message) => {
  const text = message.mine ? `You: ${message.text}` : chat?.kind === 'group' ? `${message.from}: ${message.text}` : message.text
  return message.liked ? `${text} ${LIKED}` : text
}

const page = (title: string, body: string, foot: string, above?: string): Box[] => [
  { id: 'title', x: 0, y: 0, w: SCREEN_WIDTH, h: LINE_HEIGHT, text: fitText(oneLine(title), SCREEN_WIDTH), brightness: DIM },
  { id: 'body', x: 0, y: LINE_HEIGHT, w: SCREEN_WIDTH, h: (above === undefined ? ROWS : ROWS - 1) * LINE_HEIGHT, text: body },
  ...(above === undefined ? [] : [{ id: 'above', x: 0, y: SCREEN_HEIGHT - 2 * LINE_HEIGHT, w: SCREEN_WIDTH, h: LINE_HEIGHT, text: above }]),
  { id: 'foot', x: 0, y: SCREEN_HEIGHT - LINE_HEIGHT, w: SCREEN_WIDTH, h: LINE_HEIGHT, text: foot, brightness: DIM },
]

function scroller(lines: () => readonly string[], redraw: () => void, rows = ROWS) {
  let top = 0
  const last = () => Math.max(0, lines().length - rows)
  const at = () => Math.min(top, last())
  const move = (by: number) => () => {
    top = Math.max(0, Math.min(last(), at() + by))
    redraw()
  }
  return {
    top: at,
    reset: () => {
      top = 0
    },
    shown: () =>
      lines()
        .slice(at(), at() + rows)
        .join('\n'),
    down: action({ id: 'down', say: 'Scroll down', blocked: () => (at() < last() ? null : WORDS.end), run: move(2) }),
    up: action({ id: 'up', say: 'Scroll up', blocked: () => (at() > 0 ? null : WORDS.start), run: move(-2) }),
  }
}

type Chosen = { id: string } | undefined

async function unlessSure(
  asked: Promise<Record<string, number>>,
  sureOf: (chances: Record<string, number>) => Chosen,
  otherwise: { id: string },
  again?: () => Promise<Chosen>,
) {
  const chances = await asked
  const sure = sureOf(chances) ?? (await again?.())
  return { [(sure ?? otherwise).id]: 1 }
}

async function orAgain(asked: Promise<Record<string, number>>, again: () => Promise<Chosen>) {
  const chances = await asked
  if (Math.max(0, ...Object.values(chances)) >= SURE_AT) return chances
  const found = await again()
  return found ? { [found.id]: 1 } : chances
}

interface Summarised {
  title: string
  about: string
  option: Chosen
}

async function chatByWhat(
  ask: (question: Question) => Promise<Record<string, number>>,
  words: string,
  summarised: () => readonly Summarised[],
  still: () => boolean,
): Promise<Chosen> {
  const chats = summarised()
  if (!chats.length || !still()) return undefined
  const options = chats.map((chat, at) => ({ id: `chat${at}`, say: `Open chat: ${chat.title}`, context: `About: ${chat.about}` }))
  try {
    const chances = await ask({ words, screen: BY_WHAT, options: [NONE_OF_THESE, ...options] })
    const [best] = options.map((option, at) => ({ at, chance: chances[option.id] ?? 0 })).sort((one, other) => other.chance - one.chance)
    return best && best.chance >= SURE && still() ? chats[best.at].option : undefined
  } catch {
    return undefined
  }
}

export function startWaiting(life: Lifetime, shown: Display, body: string, retry?: () => void): void {
  const again = action({ id: 'retry', say: 'Try again', run: () => retry?.() })
  const router = new Router({
    home: {
      id: 'waiting',
      actions: () => (retry ? [again] : []),
      view: () => (retry ? boxes(page(WORDS.title, body, WORDS.tapToRetry), { on: { tap: again } }) : text({ title: WORDS.title, body })),
    },
  })
  life.own(() => router.close())
  new Shell(life, shown.glasses, router)
}

export function startGlasses(life: Lifetime, shown: Display, parts: GlassesParts): GlassesApp {
  const { inbox, messenger, phrases, hearing, writer } = parts
  const diary = parts.diary ?? (() => null)
  const now = parts.now ?? Date.now
  const { glasses, upToDate } = shown
  const unseen = () => (upToDate() ? null : WORDS.loading)
  const sentIn = new Map<string, (message: Message, added?: Added | null) => void>()
  const heardIn = new Map<string, Message>()
  const chatOn = new WeakMap<Screen, { chat: string; covers: boolean }>()
  const choices = new WeakMap<Screen, () => Chat[]>()
  let held: Screen | null = null
  let said: { words: string } | null = null

  const titleOf = (id: string) => inbox.chat(id)?.title ?? 'Chat'
  const redraw = () => shell.redraw()

  const draftScreen = (id: string, given: string, spoken = false): Screen => {
    const asSaid = showable(given)
    let words = asSaid
    let lines = wrapText(words, SCREEN_WIDTH)
    const heard = heardIn.get(id)
    const book = diary()
    const read = book && heard ? meetingIn(asSaid, heard, now()) : null
    const named = read && read.start > now() ? read : null
    const eventLead = named ? `Calendar: ${spanWords(named.start, named.end, now())}, ` : ''
    const eventLine = named ? fitText(oneLine(cleanText(`${eventLead}${titleOf(id)}`)), SCREEN_WIDTH) : undefined
    const event = named && eventLine ? { title: eventLine.slice(eventLead.length), start: named.start, end: named.end } : null
    const scroll = scroller(() => lines, redraw, event ? ROWS - 1 : ROWS)
    let state: 'ready' | 'writing' | 'sending' | 'failed' | 'sent' | 'keeping' | 'kept' = 'ready'
    let attempt = {}
    let unwritten = spoken && writer !== undefined && instructed(asSaid)
    const show = (text: string) => {
      words = text
      attempt = {}
      lines = wrapText(words, SCREEN_WIDTH)
      scroll.reset()
    }
    const busy = () =>
      state === 'writing'
        ? WORDS.writing
        : state === 'sending'
          ? WORDS.sending
          : state === 'sent'
            ? WORDS.sent
            : state === 'keeping'
              ? WORDS.keeping
              : state === 'kept'
                ? WORDS.kept
                : null
    let screen: Lifetime | null = null

    const deliver = async (adding: boolean) => {
      if (!screen) return
      const entered = screen
      state = 'sending'
      redraw()
      let sent: Message | null
      try {
        sent = await entered.guard(messenger.send(id, words, attempt))
      } catch (error) {
        if (error instanceof LifetimeEnded) return
        state = 'failed'
        redraw()
        const why = troubleWords(error, '')
        if (why) shell.notice(why)
        return
      }
      let added: Meeting | null = null
      let lost = false
      if (adding && event && book) {
        try {
          added = await entered.guard(book.calendar.add(event, entered.signal))
        } catch (error) {
          if (error instanceof LifetimeEnded) return
          lost = true
        }
      }
      state = 'sent'
      if (router.current === self) router.back()
      else redraw()
      if (sent) sentIn.get(id)?.(sent, added && book ? { meeting: added, calendar: book.calendar } : null)
      else if (!lost) shell.notice(added ? WORDS.sentAndAdded : WORDS.sent)
      if (lost) shell.notice(WORDS.notAdded)
      if (added) void book?.agenda.refresh()
    }
    const send = action({
      id: 'send',
      say: 'Send',
      hint: 'Sends the reply on screen to this chat',
      risk: 'voice',
      blocked: () => busy() ?? unseen(),
      run: () => deliver(false),
    })
    const sendAndAdd = action({
      id: 'send-and-add',
      say: 'Send and add',
      hint: 'Sends the reply on screen and adds the meeting on screen to the calendar',
      risk: 'voice',
      blocked: () => busy() ?? unseen() ?? (offering() ? null : WORDS.noTime),
      run: () => deliver(true),
    })
    const keep = action({
      id: 'keep',
      say: 'Keep for later',
      hint: 'Keeps the reply as a draft in Telegram, to finish on the phone',
      risk: 'voice',
      blocked: () => busy() ?? unseen(),
      run: async () => {
        if (!screen) return
        const before = state
        state = 'keeping'
        redraw()
        let kept: boolean
        try {
          kept = await life.guard(messenger.keep(id, words, life.signal))
        } catch (error) {
          if (error instanceof LifetimeEnded) return
          state = before
          shell.notice(troubleWords(error, WORDS.notKept))
          return
        }
        if (!kept) {
          state = before
          shell.notice(WORDS.draftWaiting)
          return
        }
        state = 'kept'
        if (router.current === self) router.back()
        shell.notice(WORDS.kept)
      },
    })
    const writeOut = async () => {
      if (!screen || !writer) return
      const shown = screen
      const turn = shown.child()
      turn.timeout(() => turn.end(), WRITE_MS)
      const before = state
      state = 'writing'
      redraw()
      let written = ''
      try {
        written = showable(await turn.guard(writer.write(asSaid, turn.signal)))
      } catch {
        written = ''
      }
      turn.end()
      if (shown.ended) return
      state = before
      if (written) show(written)
      else shell.notice(WORDS.notWritten)
      redraw()
    }
    const write = action({
      id: 'write',
      say: 'Write it out',
      hint: 'Turns what was said into a full message, to check before it is sent',
      blocked: busy,
      run: writeOut,
    })
    const revert = action({
      id: 'as-said',
      say: 'As I said it',
      hint: 'Puts back the words exactly as they were said',
      blocked: busy,
      run: () => {
        show(asSaid)
        redraw()
      },
    })
    const eventNow = (): string | null => {
      if (!event || !book || diary()?.calendar !== book.calendar || event.start <= now()) return null
      const line = `Calendar: ${spanWords(event.start, event.end, now())}, ${event.title}`
      return fitText(line, SCREEN_WIDTH) === line ? line : null
    }
    const offering = () => eventNow() !== null
    const foot = () => busy() ?? (state === 'failed' ? WORDS.notSent : offering() ? WORDS.tapOrAdd : WORDS.tapToSend)

    const self: Screen = {
      id: `draft:${id}`,
      actions: () => [
        send,
        ...(offering() ? [sendAndAdd] : []),
        keep,
        ...(writer && spoken ? [words === asSaid ? write : revert] : []),
        scroll.down,
        scroll.up,
      ],
      context: () => 'A reply, not sent yet',
      enter: entered => {
        screen = entered
        if (event) entered.interval(redraw, MINUTE_MS)
        if (!unwritten) return
        unwritten = false
        void writeOut()
      },
      view: () =>
        boxes(page(`To ${titleOf(id)}`, scroll.shown(), foot(), eventNow() ?? undefined), {
          on: { tap: send, down: scroll.down, up: scroll.up },
        }),
    }
    chatOn.set(self, { chat: id, covers: true })
    return self
  }

  const repliesScreen = (id: string, reply: Action): Screen => {
    const self: Screen = {
      id: `replies:${id}`,
      actions: () => [reply],
      context: () => 'Short answers to choose from',
      view: () => list({ title: `To ${titleOf(id)}`, action: reply }),
    }
    chatOn.set(self, { chat: id, covers: true })
    return self
  }

  const chatScreen = (id: string): Screen => {
    let messages: Message[] | null = null
    let failed = false
    let why = WORDS.noLoad
    let started = 0
    let readUpTo: string | null | undefined
    let seenClear: string | null = null
    let pending = false
    let sending = false
    let undo: { message: Message; added: Added | null; timer: Timer } | null = null
    let screen: Lifetime | null = null
    let answers: Screen | null = null
    const attempts = new Map<string, object>()
    const channel = inbox.chat(id)?.kind === 'channel'
    let ad: Sponsored | null = null
    let adAsked = false
    let adSeen = false
    let adStartSeen = false

    const layout = (): {
      lines: string[]
      blocks: { message: Message; from: number; to: number }[]
      ad: { from: number; to: number } | null
    } => {
      if (failed) return { lines: wrapText(why, SCREEN_WIDTH), blocks: [], ad: null }
      if (messages === null) return { lines: [WORDS.loading], blocks: [], ad: null }
      if (messages.length === 0) return { lines: [WORDS.noMessages], blocks: [], ad: null }
      const chat = inbox.chat(id)
      const lines: string[] = []
      const blocks: { message: Message; from: number; to: number }[] = []
      for (const message of [...messages].reverse()) {
        if (lines.length) lines.push('')
        const wrapped = wrapText(cleanText(line(chat, message)), SCREEN_WIDTH)
        blocks.push({ message, from: lines.length, to: lines.length + wrapped.length })
        lines.push(...wrapped)
      }
      if (!ad) return { lines, blocks, ad: null }
      const from = lines.length + 1
      lines.push(
        '',
        ...wrapText(cleanText(`${WORDS.sponsored}: ${ad.title}`), SCREEN_WIDTH),
        ...wrapText(cleanText(ad.text), SCREEN_WIDTH),
        ...wrapText(oneLine(ad.link.replace(/^https?:\/\//, '')), SCREEN_WIDTH),
      )
      return { lines, blocks, ad: { from, to: lines.length } }
    }
    const scroll = scroller(() => layout().lines, redraw)
    const inView = (): Message[] => {
      const top = scroll.top()
      return layout()
        .blocks.filter(block => block.from < top + ROWS && block.to > top)
        .map(block => block.message)
    }

    const load = async (entered: Lifetime) => {
      const turn = ++started
      pending = true
      let loaded: Message[]
      try {
        loaded = await entered.guard(messenger.history(id, HISTORY))
      } catch (error) {
        if (error instanceof LifetimeEnded || turn !== started) return
        pending = false
        failed = true
        why = troubleWords(error, WORDS.noLoad)
        redraw()
        return
      }
      if (turn !== started) return
      pending = false
      messages = loaded
      failed = false
      parts.topics?.see(id, loaded)
      const newest = loaded.findLast(message => !message.mine)
      if (newest && loaded.at(-1) === newest) parts.topics?.suggest(id, newest)
      if (newest) heardIn.set(id, newest)
      else heardIn.delete(id)
      redraw()
      markRead(entered)
      if (channel && !adAsked) void sponsor(entered)
    }
    const sponsor = async (entered: Lifetime) => {
      adAsked = true
      try {
        ad = await entered.guard(messenger.sponsored(id))
      } catch {
        return
      }
      redraw()
    }
    const sawAd = (entered: Lifetime) => {
      const at = layout().ad
      const top = scroll.top()
      if (!ad || adSeen || !at || !upToDate()) return
      adStartSeen ||= at.from >= top && at.from < top + ROWS
      if (!adStartSeen || at.to > top + ROWS || at.to <= top) return
      adSeen = true
      void entered.guard(messenger.sawSponsored(ad)).catch(() => {
        adSeen = false
      })
    }
    const markRead = (entered: Lifetime) => {
      const newestId = messages?.at(-1)?.id ?? null
      const chat = inbox.chat(id)
      if (pending || failed || newestId === readUpTo || !chat || !hasNew(chat)) return
      readUpTo = newestId
      void entered.guard(messenger.read(id)).catch(() => {
        if (readUpTo === newestId) readUpTo = undefined
      })
    }

    const sent = (message: Message, added: Added | null = null) => {
      if (!screen) return
      undo?.timer.cancel()
      const timer = screen.timeout(() => {
        undo = null
        redraw()
      }, UNDO_MS)
      undo = { message, added, timer }
      redraw()
    }

    const takeBack = action({
      id: 'undo',
      say: 'Undo',
      hint: 'Takes back the message just sent',
      risk: 'voice',
      blocked: () => (undo ? null : WORDS.nothingToUndo),
      run: async () => {
        const pending = undo
        if (!pending || !screen) return
        pending.timer.cancel()
        undo = null
        redraw()
        const entered = screen
        try {
          await entered.guard(messenger.unsend(pending.message))
        } catch (error) {
          if (!(error instanceof LifetimeEnded)) shell.notice(troubleWords(error, WORDS.notUndone))
          return
        }
        if (!pending.added) return shell.notice(WORDS.undone)
        try {
          await entered.guard(pending.added.calendar.remove(pending.added.meeting, entered.signal))
        } catch (error) {
          if (!(error instanceof LifetimeEnded)) shell.notice(WORDS.meetingKept)
          return
        }
        shell.notice(WORDS.undone)
        void diary()?.agenda.refresh()
      },
    })

    const again = action({
      id: 'reload',
      say: 'Try again',
      hint: 'Loads this chat again',
      blocked: () => (pending ? WORDS.loading : null),
      run: () => {
        if (screen) void load(screen)
      },
    })

    const current = () => !pending && !failed && messages !== null
    const keyOf = (message: Message) => `${message.id}\n${message.text}`
    const inSight = () => (current() && upToDate() ? (inView().find(message => !message.mine) ?? null) : null)
    const seen = (message: Message) => keyOf(message) === seenClear
    const newest = () => {
      const message = inSight()
      return message && seen(message) ? message : null
    }
    const onNewest = (spec: {
      id: string
      say: string
      hint: string
      done: string
      failed: string
      refused?: (message: Message) => string | null
      act: (message: Message) => Promise<void>
    }) => {
      let acting = false
      const run = async (message: Message) => {
        if (!screen || acting) return
        const entered = screen
        acting = true
        try {
          await entered.guard(spec.act(message))
        } catch (error) {
          acting = false
          if (!(error instanceof LifetimeEnded)) shell.notice(troubleWords(error, spec.failed))
          return
        }
        acting = false
        shell.notice(spec.done)
      }
      return action<Message>({
        id: spec.id,
        say: spec.say,
        hint: spec.hint,
        risk: 'voice',
        blocked: () => {
          if (!current() || !upToDate()) return WORDS.loading
          const message = inSight()
          if (!message) return WORDS.nothingFromOthers
          return seen(message) ? (spec.refused?.(message) ?? null) : WORDS.loading
        },
        targets: () => {
          const message = newest()
          return message ? [{ id: keyOf(message), say: WORDS.newestMessage, value: message }] : []
        },
        choose: () => {
          const message = newest()
          if (message) void run(message)
        },
        run,
      })
    }
    const like = onNewest({
      id: 'like',
      say: 'Like',
      hint: 'Sends a thumbs-up to the first message from someone else that is on screen',
      done: WORDS.liked,
      failed: WORDS.notLiked,
      refused: message => (message.liked ? WORDS.alreadyLiked : null),
      act: message => messenger.like(message),
    })
    const save = onNewest({
      id: 'save',
      say: 'Save',
      hint: 'Copies the first message from someone else that is on screen to Saved Messages',
      done: WORDS.saved,
      failed: WORDS.notSaved,
      act: message => messenger.save(message),
    })

    const reply: Action = action<string>({
      id: 'reply',
      say: REPLY,
      hint: 'Sends one short answer to the chat on screen',
      risk: 'voice',
      blocked: () => (sending ? WORDS.sending : unseen()),
      targets: () => {
        const own = new Set(phrases.list())
        const asked = messages?.findLast(message => !message.mine)
        const fixed = quickReplies(asked?.text ?? null, phrases.list())
        const there = new Set(fixed.map(text => text.toLowerCase()))
        const drafted = (parts.topics?.replies(id, messages?.at(-1)) ?? []).filter(
          text => fitText(oneLine(text), ROW_WIDTH) === text && [...text].every(hasGlyph) && !there.has(text.toLowerCase()),
        )
        return [
          ...fixed.map(text => ({ id: text, say: text, value: text, private: own.has(text) })),
          ...drafted.map(text => ({ id: text, say: text, value: text, private: true })),
        ]
      },
      choose: () => {
        answers = repliesScreen(id, reply)
        router.open(answers)
      },
      run: async text => {
        if (!screen) return
        if (fitText(oneLine(text), ROW_WIDTH) !== text) {
          if (router.current === answers) router.replace(draftScreen(id, text))
          else router.open(draftScreen(id, text))
          return
        }
        sending = true
        const attempt = attempts.get(text) ?? {}
        attempts.set(text, attempt)
        let message: Message | null
        try {
          message = await screen.guard(messenger.send(id, text, attempt))
          attempts.delete(text)
        } catch (error) {
          sending = false
          if (!(error instanceof LifetimeEnded)) shell.notice(troubleWords(error, WORDS.notSent))
          return
        }
        sending = false
        if (router.current === answers) router.back()
        if (message) sent(message)
        else shell.notice(WORDS.sent)
      },
    })

    const self: Screen = {
      id: `chat:${id}`,
      actions: () =>
        failed ? [again, takeBack] : channel ? [like, save, scroll.down, scroll.up] : [reply, like, save, takeBack, scroll.down, scroll.up],
      context: () => 'One chat, newest message first',
      enter: entered => {
        screen = entered
        sentIn.set(id, sent)
        entered.own(() => {
          if (sentIn.get(id) === sent) sentIn.delete(id)
          heardIn.delete(id)
        })
        entered.own(messenger.onChange(() => void load(entered)))
        entered.own(
          shown.onClear(() => {
            if (router.current !== self) return
            const message = inSight()
            seenClear = message ? keyOf(message) : null
            sawAd(entered)
          }),
        )
        entered.own(inbox.onChange(() => markRead(entered)))
        void load(entered)
      },
      view: () =>
        failed
          ? boxes(page(titleOf(id), scroll.shown(), undo ? (undo.added ? WORDS.undoBoth : WORDS.undo) : WORDS.tapToRetry), {
              on: { tap: undo ? takeBack : again },
            })
          : channel
            ? boxes(page(titleOf(id), scroll.shown(), WORDS.readOnly), { on: { down: scroll.down, up: scroll.up } })
            : boxes(
                page(titleOf(id), scroll.shown(), undo ? (undo.added ? WORDS.undoBoth : WORDS.undo) : messages ? WORDS.tapToReply : ''),
                {
                  on: { tap: undo ? takeBack : reply, down: scroll.down, up: scroll.up },
                },
              ),
    }
    if (!channel) chatOn.set(self, { chat: id, covers: false })
    return self
  }

  const namesGo = Boolean(hearing?.model)
  const chatTargets = (chats: readonly Chat[], named = false) =>
    chats.map(chat => ({ id: chat.id, say: label(chat), value: chat, private: !named }))

  const elsewhere = (words: string) => {
    const shown = new Set(inbox.shown().map(chat => chat.id))
    return (
      addressed(
        words,
        inbox.all().filter(chat => !shown.has(chat.id)),
      ).matches.length > 0
    )
  }

  const named = () => {
    const heard = said
    said = null
    if (!heard) return { matches: [], rest: '', elsewhere: false }
    const found = addressed(heard.words, inbox.shown())
    return {
      matches: found.matches,
      rest: found.rest,
      elsewhere: found.matches.length === 0 && elsewhere(heard.words),
      words: heard.words,
    }
  }

  const pick = (among: readonly Chat[]) => {
    const offered = () => (among.length ? inbox.shown().filter(chat => among.some(wanted => wanted.id === chat.id)) : inbox.shown())
    const one = action<Chat>({
      id: 'open-one',
      say: 'Choose chat',
      targets: () => chatTargets(offered()),
      run: chat => router.jump(chatScreen(chat.id)),
    })
    const picker: Screen = {
      id: PICKER,
      actions: () => [one],
      context: () => CHATS_TO_CHOOSE,
      view: () => list({ title: WORDS.whichChat, action: one, empty: WORDS.noChats }),
    }
    choices.set(picker, offered)
    router.open(picker)
  }

  const open: Action = action<Chat>({
    id: 'open',
    say: 'Open chat',
    ...(namesGo ? {} : { hint: 'Shows the newest messages of one chat, which the user may name' }),
    targets: () => chatTargets(inbox.shown(), namesGo),
    choose: () => {
      const { matches, elsewhere } = named()
      if (elsewhere) shell.notice(WORDS.notOnGlasses)
      else if (matches.length === 1) router.jump(chatScreen(matches[0].id))
      else pick(matches)
    },
    run: chat => router.jump(chatScreen(chat.id)),
  })

  const message: Action = action<Chat>({
    id: 'message',
    say: 'Message someone',
    hint: 'Starts a message to a chat the user names, with the words that follow the name',
    targets: () => chatTargets(inbox.shown()),
    choose: () => {
      const { matches, rest, elsewhere } = named()
      if (elsewhere) shell.notice(WORDS.notOnGlasses)
      else if (matches.length !== 1) pick(matches)
      else if (showable(rest) && matches[0].kind !== 'channel')
        router.jump(chatScreen(matches[0].id), draftScreen(matches[0].id, rest, true))
      else router.jump(chatScreen(matches[0].id))
    },
    run: chat => router.open(chatScreen(chat.id)),
  })

  const unread = () =>
    inbox
      .shown()
      .filter(hasNew)
      .map(chat => chat.id)
      .sort()
  const markRead = async (ids: readonly string[]) => {
    try {
      await life.guard(Promise.all(ids.map(id => messenger.read(id))))
    } catch (error) {
      if (!(error instanceof LifetimeEnded)) shell.notice(troubleWords(error, WORDS.notRead))
      return
    }
    redraw()
  }

  const readAll = action<readonly string[]>({
    id: 'read-all',
    say: 'Mark all read',
    hint: 'Marks every chat on the list as read',
    risk: 'voice',
    blocked: () => (unread().length ? null : WORDS.nothingUnread),
    targets: () => {
      const ids = unread()
      return [{ id: ids.join(' '), say: WORDS.listedChats, value: ids }]
    },
    choose: () => void markRead(unread()),
    run: markRead,
  })

  const digest = () =>
    inbox.shown().flatMap(chat => {
      const about = showable(parts.topics?.about(chat.id) ?? '')
      return about ? [{ title: fitText(oneLine(cleanText(chat.title)), SCREEN_WIDTH), about }] : []
    })

  const catchUpScreen = (): Screen => {
    const lines = () => {
      const chats = digest()
      if (!chats.length) return [WORDS.caughtUp]
      return chats.flatMap((chat, at) => [...(at ? [''] : []), chat.title, ...wrapText(chat.about, SCREEN_WIDTH)])
    }
    const scroll = scroller(lines, redraw)
    return {
      id: 'catch-up',
      actions: () => [scroll.down, scroll.up],
      context: () => 'A short summary of each chat on the list',
      view: () => boxes(page(WORDS.catchUp, scroll.shown(), ''), { on: { down: scroll.down, up: scroll.up } }),
    }
  }

  const catchUp = action({
    id: 'catch-up',
    say: WORDS.catchUp,
    hint: 'Shows a short summary of what is new in each chat on the list',
    run: () => router.open(catchUpScreen()),
  })

  const nextMeeting = (): string | null => {
    const next = diary()?.agenda.next()
    if (!next) return null
    const title = oneLine(cleanText(next.title))
    const running = next.start <= now()
    const time = whenWords(next.start, now()).replace(/^Today /, '')
    if (parts.title) return `${parts.title}, ${running ? 'now' : `next ${time}`} ${title}`
    return running ? `Now: ${title}` : `Next: ${time} ${title}`
  }

  const router: Router = new Router({
    home: {
      id: HOME,
      actions: () => (digest().length ? [catchUp] : []),
      context: () => LIST_OF_CHATS,
      view: () =>
        list({
          title: inbox.problem && inbox.shown().length ? inbox.problem : (nextMeeting() ?? parts.title ?? WORDS.title),
          action: open,
          empty: inbox.problem ?? { loading: WORDS.loading, none: WORDS.noneYet, unpicked: WORDS.noChats }[inbox.empty],
        }),
    },
    actions: () => [open, message, readAll],
  })

  const choose: Agent = heard => {
    const offered = held && router.current === held ? choices.get(held) : undefined
    if (!offered) return { kind: 'notMine' }
    const { matches } = findNamed(heard.words, offered())
    if (matches.length !== 1) return { kind: 'handled', say: WORDS.noSuchChat }
    router.jump(chatScreen(matches[0].id))
    return { kind: 'handled' }
  }

  const absent: Agent = heard => {
    const nobody = addressed(heard.words, inbox.shown()).matches.length === 0
    return nobody && NAMES_A_CHAT.test(heard.words) && elsewhere(heard.words)
      ? { kind: 'handled', say: WORDS.notOnGlasses }
      : { kind: 'notMine' }
  }

  const dictate: Agent = heard => {
    const on = held && router.current === held ? chatOn.get(held) : undefined
    const words = showable(heard.words)
    if (!on || !words) return { kind: 'notMine' }
    if (on.covers) router.replace(draftScreen(on.chat, words, true))
    else router.open(draftScreen(on.chat, words, true))
    return { kind: 'handled' }
  }

  const forModel = (question: Question): Question => {
    const { screen, ...asked } = question
    const said = CHAT_ROWS.has(router.current.id) ? CHAT_ROWS.get(router.current.id) : screen
    return {
      ...asked,
      ...(said ? { screen: said } : {}),
      options: question.options.flatMap(({ target, ...option }) => {
        if (option.action !== open.id) return [option]
        if (target === undefined) return [namesGo ? { ...option, say: SOME_CHAT } : option]
        const chat = inbox.shown().find(shown => shown.id === target)
        const about = chat ? parts.topics?.about(chat.id) : undefined
        return chat
          ? [{ id: option.id, say: `${open.say}: ${chat.title}`, action: open.id, ...(about ? { context: `About: ${about}` } : {}) }]
          : []
      }),
    }
  }

  const asked = hearing?.model ?? matchWords
  const model: NavigatorModel = {
    choose: (question, turn) => {
      const command = commandOf(question.words)
      const offered = question.options.filter(option => option.role === undefined)
      const pass = question.options.find(passed => passed.role === 'pass')
      const replies = pass && chatOn.has(router.current)
      if (replies && instructed(question.words)) return Promise.resolve({ [pass.id]: 1 })
      const opens = (chat: string) => offered.find(one => one.action === open.id && one.target === chat)
      let byWhat = !replies
      if (command && !offered.some(option => sameWords(option.say, question.words))) {
        const meant = command === 'message' ? message : open
        const { matches } = addressed(question.words, inbox.shown())
        const away = matches.length === 0 && NAMES_A_CHAT.test(question.words) && elsewhere(question.words)
        byWhat = namesGo && meant === open && matches.length === 0 && !away
        const replying = replies && matches.length === 0 && !away
        const bare = offered.find(one => one.action === meant.id && one.target === undefined)
        const only = matches.length === 1 && meant === open ? opens(matches[0].id) : undefined
        const option = away || replying ? pass : (bare ?? only)
        if (option && !byWhat) return Promise.resolve({ [option.id]: 1 })
      }
      if (!replies && !hasCommand(question.words) && router.current.id === HOME) {
        const { matches } = findNamed(question.words, inbox.shown())
        const there = matches.length === 1 ? opens(matches[0].id) : undefined
        if (there) return Promise.resolve({ [there.id]: 1 })
      }
      const summarised = () =>
        inbox
          .shown()
          .map(chat => ({ title: chat.title, about: parts.topics?.about(chat.id) ?? '', option: opens(chat.id) }))
          .filter(chat => chat.about && chat.option)
      const ask = (dedicated: Question) => asked.choose(dedicated, turn)
      const again = byWhat ? () => chatByWhat(ask, question.words, summarised, () => parts.topics?.on === true) : undefined
      if (!replies) return again ? orAgain(asked.choose(forModel(question), turn), again) : asked.choose(forModel(question), turn)
      const answer = (text: string) => sameWords(`${REPLY}: ${question.words.replace(REPLY_LEAD, '')}`, text)
      const answered = offered.find(option => answer(option.say))
      if (answered) return Promise.resolve({ [answered.id]: 1 })
      const commands = offered.filter(option => !option.say.startsWith(`${REPLY}: `))
      const told = { ...question, options: question.options.map(option => (option === pass ? { ...option, say: A_MESSAGE } : option)) }
      const bar = (option: (typeof offered)[number]) => {
        const chat = option.action === open.id && option.target !== undefined ? inbox.chat(option.target) : undefined
        return chat && !command && !sameWords(question.words, chat.title) ? NAMED_SURE : SURE
      }
      const sureOf = (chances: Record<string, number>) => commands.find(option => (chances[option.id] ?? 0) >= bar(option))
      return unlessSure(asked.choose(forModel(told), turn), sureOf, pass, again)
    },
  }

  const shell: Shell = new Shell(
    life,
    glasses,
    router,
    hearing
      ? {
          voice: {
            transcribe: async (audio, turn) => {
              const words = await turn.guard(hearing.transcribe(audio, turn))
              const mine = words ? { words } : null
              said = mine
              turn.own(() => {
                void Promise.resolve().then(() => {
                  if (said === mine) said = null
                })
              })
              return words
            },
            model,
            agents: [absent, choose, dictate],
            get otherwise() {
              return chatOn.has(router.current) ? REPLY_HERE : NOT_A_COMMAND
            },
            onListen: () => {
              said = null
              held = router.current
            },
          },
        }
      : {},
  )
  life.own(() => router.close())
  life.own(
    shown.onUncover(() => {
      void Promise.resolve().then(redraw)
    }),
  )
  life.own(inbox.onChange(redraw))
  if (parts.onDiary) life.own(parts.onDiary(redraw))
  life.own(phrases.onChange(redraw))
  if (parts.topics) life.own(parts.topics.onChange(redraw))

  return { router, shell }
}
