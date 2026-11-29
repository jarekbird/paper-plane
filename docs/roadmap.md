# Roadmap

Decided with Jarek on 2026-11-23. A feature is done when its screen is designed, it is built, its tests below pass,
and Jarek has tried it on real glasses. Deadline: 29 November, 12:59 Mountain (`docs/hackathon.md`).

## Why this list

Most Telegram entries are one app: picked chats as cards, three AI drafts, tap to send, hold to dictate, through a
bot or a server the user hosts. Paper Plane stands out by:

1. **Nothing to host.** A real Telegram client on the phone alone: install, sign in, done.
2. **Everything by voice**, not only dictation: any action from any screen.
3. **What only a real client can do**: Telegram drafts, Saved Messages, reactions, folders, undo.
4. **A true two-track flow**: a time in a message becomes an answer and a calendar event in one tap.
5. **Proof**: real glasses, a real account, a published voice test.
6. **No model reads your messages** unless you turn that on (rule G5, Chat summaries); to open a chat by voice
   the navigator is given your chats' names only.

## Features

| #   | Feature                                                                                                    | State                    |
| --- | ---------------------------------------------------------------------------------------------------------- | ------------------------ |
| 1   | Sign in on the phone: number, code, two-step password; stays signed in; sign out                           | built; on the glasses' phone with Telegram |
| 2   | Every chat on the glasses, or pick what reaches them: single chats, or a whole Telegram folder             | built, on samples        |
| 3   | Home: the chats shown, unread first, mentions marked, live as messages arrive                              | built, on samples        |
| 4   | Read: newest message first, names in groups, attachments named, marked read when shown                     | built; read on the glasses |
| 5   | Reply by voice: hold, speak, see it, tap sends; say it again to replace; double tap drops                  | built; sent on the glasses |
| 6   | Say it short: "tell her yes and ask where" becomes a full message to check and send                        | built; 93 of 102 on the real model |
| 7   | Quick replies: three short answers from fixed rules and the user's own phrases                              | built; sent and undone on Telegram |
| 8   | Anything by voice, from any screen: open a chat, message someone, mark read, mute, go back                 | built; 48 of 50; a chat by name on the glasses; no mute |
| 9   | Undo: "Sent. Tap to undo" for five seconds                                                                 | built; undone on Telegram |
| 10  | Telegram + Calendar: next meeting on home; a time in a message offers "answer and add to calendar"         | built; run on Google and with Telegram, a test account |
| 11  | Park it: "Keep for later" makes an unsent reply the chat's Telegram draft; "Save" copies to Saved Messages   | built; both run on Telegram |
| 12  | Reactions: "like that"                                                                                     | built; liked on Telegram |
| 13  | Channel digest, each followed by Telegram's sponsored message (rule G6)                                    | built, on samples        |
| 14  | Privacy screen: what leaves the phone, in plain words                                                      | built                    |
| 15  | Trouble handled: no connection, Telegram asking to wait, signed out elsewhere                              | built; no connection run on Telegram |
| 16  | Sample account for judges, no sign-in                                                                      | built                    |
| 17  | Submission: `.ehpk`, Even Hub beta, README, a 3-minute video on real glasses                               | beta 0.3.7: Telegram, voice, Calendar |
| 18  | Chat summaries, off by default: ask for a chat by what it is about (as t3-g2's Thread summaries)           | built, on samples        |

Order: 1 to 9 first, then 10, 11, 12, 13. 14 to 17 run alongside.

## The Telegram build

- It has an app id (my.telegram.org) since 26 November, kept only where the build is packed. A build without one
  has no Telegram and shows only the sample account.
- `VITE_RELAY` is in the build (the Worker `paper-plane-relay` is deployed and holds its key): without it a hold on
  real glasses hears nothing.
- Runs on real Telegram, on Jarek's own account, from the app in the simulator, writing only to Saved Messages,
  each result checked in Telegram Web: the README's "State" has the list. Not tried there: folders, mentions,
  channels, "Telegram says wait", a sign-in ended from another device.

## Not now

- Mute ("mute this for an hour"): left out (Jarek, 2026-11-26).

- Voice messages (send from the glasses, read incoming ones as text).
- Gmail.
- AI that reads chats to suggest replies (rule G5).

## How each feature is tested

- Unit tests on Earshot's stand-in glasses for every screen and rule.
- One contract test, run against the sample account in CI. Telegram's test servers stopped taking test numbers in
  2026, so against Telegram it runs by hand on Jarek's own account, writing only to Saved Messages.
- A simulator run per screen, with a recording.
- A voice test: 50 phrases against the real navigator, with the score in the README (`docs/proof/voice/live.md`:
  48 of 50). Speech-to-text on real glasses is not part of it yet.
- Failure paths: wrong code, lost connection, Telegram's wait limits.
- Jarek's pass on real glasses.
