# Paper Plane

Telegram on [Even Realities G2](https://www.evenrealities.com) glasses: the chats you pick, at a glance, answered by
voice. Hold the touchpad, say the reply, read it back on the glasses, tap to send.

Built for the **Heads Up** hackathon (Even Realities × TVM Ventures × Daos Hub), 23–29 November 2026.
Tracks: **Messaging & News** (Telegram) and **AI Assistants & Work** (Google Calendar, and OpenRouter to turn what
you say into an action or a message), in one flow.

**Demo video, 2 minutes 55 seconds:** <https://youtu.be/cHQlxldYWdk>. It is the app in Even's simulator on its sample chats; each spoken command
is synthesized speech, heard by the app's real speech-to-text and navigator. It marks which parts come from
[Earshot](https://github.com/jarekbird/earshot), the voice-first framework the app is built on.

## What it does

| On the glasses                       | How                                                                |
| ------------------------------------ | ------------------------------------------------------------------ |
| Your chats, with what is new         | Every chat of the account (the first 100 of your Telegram list), until you tick some on the phone, one by one or a whole Telegram folder; then only those reach the glasses. Chats with something new come first, then the one with the newest message, and `@` marks one where you were mentioned |
| The newest message of a chat         | Tap a chat                                                         |
| A reply by voice                     | Hold, speak, check the words, tap to send                          |
| A message from a few words           | In a chat, hold and say "tell her yes and ask where": it is written out, you check it, tap |
| A short answer without speaking      | Tap the chat, pick Yes, No or one of your own phrases, tap         |
| A reply drafted for you              | With Chat summaries on, the short answers also offer up to three replies an AI model drafted for the newest message. Swipe to one and tap to send it |
| A message taken back                 | "Sent. Tap to undo" for five seconds                               |
| A reply kept for later               | Menu > Keep for later: it becomes the chat's draft in Telegram     |
| A thumbs-up, or a message saved      | Menu > Like, or Save (to Saved Messages); or say "like that"       |
| A channel's posts                    | Tap the channel: its posts, then Telegram's sponsored message, as Telegram's terms ask |
| A chat, straight away                | Hold and say its name, or "go to Sam", "what did Anna say": one question to the navigator opens it, from any screen |
| Anything else by voice               | Hold and say it: "message Sam the demo moved", "mark all read", "like that", "go back" |
| A chat by what it is about           | Off until you turn on Chat summaries on the phone. Then "the one about the trip" finds it: an AI model keeps a short summary of each chat on your glasses |
| What is new, in a few lines          | With Chat summaries on: "Catch up" on the list, from the menu or by voice, shows each chat's summary |
| Your next meeting                    | The top line of the list, once you connect Google Calendar on the phone: "Next: 11 AM Design review" |
| An answer and a calendar entry       | Someone writes "I can do 12:30". Say your reply; the screen also shows "Calendar: Today 12:30 to 1:30 PM, Anna". Tap sends the reply; "Send and add" (menu or voice) sends it and adds the meeting; one undo takes back both. If your reply names another time ("make it four"), that is the time added |
| What is wrong, when something is     | "Cannot reach Telegram", "Telegram says wait 2 minutes", "Signed out of Telegram": said on the glasses, and a reply you wrote stays until it can go |

Nothing is ever sent on a model's word alone: every message shows its exact text and where it goes, and only your tap
sends it. And no model reads your messages unless you turn on Chat summaries: without it a model is given what you
say and the names of the chats on your glasses, so that saying a name opens the chat, and nothing of what is in
them; with it, a model summarises those chats and drafts short replies to a chat's newest message, and still
never sends one: only your tap does. What
leaves the phone, in plain words: [PRIVACY.md](PRIVACY.md), and the same on the app's phone page.

### Tried on the real models

- **Voice: 48 of 50** spoken commands and replies did what was meant, on the real navigator model, and nothing was
  sent without a tap ([docs/proof/voice/live.md](docs/proof/voice/live.md)). In a chat, what you say is the reply
  unless it clearly is a command.
- **"Say it short": 93 of 102** instructions came back as the message that was meant, usually in half a second
  ([docs/proof/say-it-short/live.md](docs/proof/say-it-short/live.md)).
- **Spoken audio:** synthesized speech through the simulator's microphone, the relay and both models: words were
  back 0.8 s after a hold. It found that speech-to-text's punctuation ("Go home!") could turn a command into a
  reply to check, and that "open the chat with Anna" asked which chat; both are fixed
  ([docs/proof/voice/speech.md](docs/proof/voice/speech.md)).

### State

As filed, 29 November. The beta on the Even Hub is 0.3.9.

- **Built on the last day, in 0.3.9:** the Catch up page and drafted replies, both under Chat summaries. The
  drafter was tried against the real model on twelve messages: three short replies in about a second, and a message that dictates its own answer can steer it, which is why drafts come after the fixed answers and a draft of three words or more that only repeats words of the message is dropped. Both were then run in the simulator on the sample chats with the real models, as the video shows. Both were also seen on the author's glasses with his own account: the Catch up page, and drafts below the fixed answers.

- **On real glasses (28 and 29 November), on the author's Even G2 and phone, with his own Telegram account:**
  signing in on the phone page with his number and the code Telegram sent; reading a chat; a reply by voice (hold,
  speak, check the words, tap to send); and opening a chat by saying its name; and on 0.3.9, with Chat summaries turned on, the Catch up page with a summary of each chat, and a chat's short answers with drafted replies below them (seen, none sent). Not yet tried on the glasses: Google Calendar, asking for a chat by what it is about, and sending a short answer or a draft.
- **Measured on the real models, on the sample chats:** voice commands, dictated replies and requests for a chat, 41 of
  44 holds as meant ([docs/proof/voice/one-call.md](docs/proof/voice/one-call.md)); Chat summaries, 9 of 11
  requests by topic as meant ([docs/proof/chat-summaries/live.md](docs/proof/chat-summaries/live.md)). The words
  were typed, not spoken.
- **Works in the simulator:** every screen and the voice flow above, against a built-in sample account. The voice
  relay is deployed, and both models were tried live (above).
- **Tried on real Telegram (26 November), from the app in the simulator, on the author's own account, writing only
  to Saved Messages, each result checked in Telegram Web:**
  - signing in with number and code, the list of chats, staying signed in over a restart, signing out;
  - a reply sent (there within half a second of the tap), left, and another undone; a reply said again to replace
    it, and dropped by a double tap; a quick reply sent and undone;
  - a message sent from another device showing on the open chat at once;
  - "Keep for later" as the chat's draft; a like; "Save";
  - by voice: "Open" and "Message" a chat by its name, "Go back", "Go home";
  - a spoken reply through the real speech-to-text, sent and undone;
  - Telegram cut off by a local proxy: "Cannot reach Telegram", "Not sent. Tap to try again", and exactly one copy
    sent after it came back; a message that arrived meanwhile shown without reopening; a start with no network
    saying so and recovering;
  - with a test Google account connected beside Telegram: the next meeting on the list, a reply to a note with a
    time that adds the meeting, and one undo taking back both.

  Most holds had scripted words. Not tried there: folders, mentions and channels (the account has none picked for
  it), "Telegram says wait", a sign-in ended from another device.
- **Tried on real Google (26 November), with a test Google account, from the app in the simulator on the sample
  chats, through the deployed relay:** connecting by the code from the relay's page; the next meeting read from
  Google onto the list; a reply with "Send and add", after which the meeting was in Google Calendar; a second one
  undone ("Taken back"), which left Google's calendar as it was; disconnecting; a wrong code and "Cancel"; entries
  of every kind (all day: passed by; running: "now"; a long name: cut; no name: "Busy"); and, an hour later, the
  key from Google renewed through the relay without a word to the user. The app is in Google's testing
  mode, so only the test accounts listed in its Google Cloud project can connect. Not tried: opening Google's
  sign-in from inside the Even app on a phone.
- **Not proven yet:** Google Calendar from the Even app on a phone (only test accounts can connect), sending a short answer or a drafted reply from the glasses, and asking for a chat by what it is about on real chats, or spoken rather than
  typed.
- **Next:** the list in [docs/roadmap.md](docs/roadmap.md).

## Run it

Needs Node.js 24.

```sh
npm ci
npm run dev                                           # the app, on http://127.0.0.1:5183
npx evenhub-simulator http://127.0.0.1:5183           # Even's simulator, in a second terminal
```

In the simulator: swipe to move, tap to open a chat, double tap to go back. To try a spoken reply without a microphone
or any service, open `http://127.0.0.1:5183/#say=See you at noon` instead: each hold then "hears" that sentence.
To see what the glasses say when Telegram is in trouble, add `#trouble=unreachable` or `#trouble=wait`: the sample
chats lose Telegram eight seconds after launch and have it back at thirty. In a build with Telegram in it, add
`account=sample` too: trouble is never staged on your own chats. `#account=sample&trouble=ended` starts signed in
to the sample sign-in and ends it from "another device".

```sh
npm run check   # format, lint, architecture rules, types, tests, build and Even Hub's store rules
```

### Your own Telegram account

The build has Telegram in it only when it is given a Telegram app id (from <https://my.telegram.org/apps>). Put it
in `.env.local`, which is never committed:

```sh
VITE_TELEGRAM_API_ID=1234567
VITE_TELEGRAM_API_HASH=0123456789abcdef0123456789abcdef
```

The phone page then has a Telegram section: your number, the code Telegram sends to your Telegram app, and your
password if the account has one. To see that section without Telegram, open `http://127.0.0.1:5183/#account=sample`
and use the code `12345`.

### Voice

Without a relay, a hold hears nothing outside the simulator's `#say=`. The relay is a small Cloudflare Worker
(`worker/`) that holds an [OpenRouter](https://openrouter.ai) key, so the key is never in the app:

```sh
npx wrangler deploy --config worker/wrangler.toml
npx wrangler secret put OPENROUTER_KEY --config worker/wrangler.toml
```

For Google Calendar the same Worker takes the sign-in from Google: make an OAuth client (type "Web application")
in a Google Cloud project with the Calendar API on, give it the redirect address
`https://<your worker>/google/callback`, put its client id in `worker/wrangler.toml` as the variable
`GOOGLE_CLIENT_ID`, and its secret on the Worker:

```sh
npx wrangler secret put GOOGLE_CLIENT_SECRET --config worker/wrangler.toml
```

Then tell the build that its relay can do this, in `.env.local`:

```sh
VITE_GOOGLE_CALENDAR=on
```

Without that line the app offers no calendar but the sample one, so nobody is sent to a relay that cannot sign
them in. To try the connect step without Google, open
`http://127.0.0.1:5183/#account=sample`, choose "Connect Google Calendar" and type the code `123456`.

Then put its address in `.env.local` as `VITE_RELAY=https://…` and in the network whitelist of `app.json`. What it
is sent: the sound of a hold, and the words heard in it with the names of the app's own actions. Never a chat, a
person or a message from Telegram.

## How it is built

- An Even Hub app: web files in the Even Realities App's web view, drawing on the glasses through the Even Hub SDK.
- On [Earshot](https://github.com/jarekbird/earshot), a voice-first framework for G2 apps: the app declares what it
  can do as actions, and the touchpad, Even's menu and your voice all run those same actions.
- Telegram is reached as a client, signed in as you, straight from your phone. No server of ours sees your chats.
- Speech becomes words, and words an action, through OpenRouter (Whisper, and TypeSafe's Jev to choose the action),
  behind Earshot's relay as a Worker that stores and logs nothing.
- The rules the code is held to are in [CLAUDE.md](CLAUDE.md), and the checks behind them in
  [docs/test-map.md](docs/test-map.md).

## What existed before 23 November

The hackathon asks for this. Everything in `src/` was written during the build week. Not written here:

- [Earshot](https://github.com/jarekbird/earshot) (MIT, by the same author): screens, touch, hold-to-talk and the
  voice navigator. It was begun on 20 November, three days before the build week, and built further during it, in
  its own repository. This app uses it as it stood at `v0.0.63`, of 27 November.
- Used as they were: the Even Hub SDK, simulator and CLI, [mtcute](https://mtcute.dev) for Telegram's protocol, and
  [libphonenumber-js](https://gitlab.com/catamphetamine/libphonenumber-js) to group a phone number as it is typed.
- The development framework (`CLAUDE.md`, `eslint/`, `scripts/`, `.claude/skills`, the test map): its structure and
  lint rules are ported from the author's earlier G2 apps and adapted to this one.

MIT licensed.
