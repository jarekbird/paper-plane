# Submission

Roadmap 17. Filed on 29 November 2026, on Jarek's word, about three hours before it was due (12:59 Mountain, 23:59
Dubai): <https://dorahacks.io/build/52543>, on DoraHacks, as `jarekbird`, in the tracks Messaging & News and AI
Assistants & Work. What follows is what was filed. The terms are in `docs/hackathon.md`.

## What goes in

| Asked for | Where it is | State |
| --- | --- | --- |
| Public repository | <https://github.com/jarekbird/paper-plane> | there |
| README with setup, and what existed before 23 November | `README.md` | there |
| Demo video, up to 3 minutes; DoraHacks takes it as a link | <https://youtu.be/cHQlxldYWdk>: 2 minutes 55 seconds, unlisted; how it was made is below | there |
| Short description: the problem, who it is for, how it works, the track | below | filed |
| Packed `.ehpk` (optional) | `npm run pack`; the beta on the Even Hub | 0.3.9 is on beta |
| Up to five feature requests for the APIs used (optional) | below | filed, in the description |

## Description

**Name:** Paper Plane

**One line:** Telegram on your glasses, with your calendar in the same flow: read at a glance, answer by voice,
send with one tap.

**What is judged, and what answers it.**

- _Usefulness on G2._ The moment is a message that arrives while your hands and eyes are busy. The chats you picked
  are one glance away under your next meeting, one tap reads the newest message, and a hold answers it, with the
  phone still in the pocket. With Chat summaries on, "Catch up" shows what is new in each chat in a few lines. Reading, answering by voice, opening a chat by its name and Catch up were done on the author's own glasses with his own account, and the drafted replies were seen there.
- _Read and write._ Nothing needs long dictation. A few words become the message ("tell her yes and ask where").
  Short answers are offered to fit what was asked (a question gets Yes, No, Let me check) beside your own phrases,
  in two taps. One sentence does the rest ("message Sam the demo moved", "like that"). With Google Calendar
  connected, when you answer a message that names a time, the meeting is offered beside your reply without your
  asking. After a reply is sent, "Tap to undo" stays for five seconds. And with Chat summaries on, an AI model drafts up to three replies to the chat's newest message, which wait below the fixed answers for you to approve with a tap.
- _Technical execution._ A real Telegram client on the phone, with no server of ours between you and Telegram, and
  one small Worker for voice and Google sign-in. 933 tests and the checks behind the rules in `CLAUDE.md` run on
  every change, voice was measured on the real models (below), and 0.3.9 is in beta on the Even Hub.
- _UX for display and voice._ One thing on screen and a few words. Voice chooses among the same actions as touch
  and the menu on a screen, because Earshot runs one set of actions for all three; sending still takes a tap. The
  exact words show before anything is sent, and trouble is said plainly.
- _Business potential and safety._ It needs no bot and no server of the user's: sign in on the phone and it works.
  No model reads your messages unless you turn that on, nothing is sent on a model's word, no key is in the app,
  and it handles no money. Earshot is there for the next G2 app to be built the same way.

**The problem.** A message arrives while your hands and eyes are busy. Taking out the phone means losing the moment
you were in, and usually ten more minutes with it.

**Who it is for.** People whose day runs through Telegram and who want to stay in the room: on a walk, at the
stove, in a meeting, on a bike.

**How it works.**

- The glasses show your chats. Tick some on the phone, or a whole Telegram folder, and only those reach them.
- The glasses show those chats with what is new. A tap opens one, newest message first.
- To answer, hold the touchpad and speak. Your words appear on the glasses; one tap sends them, and "Sent. Tap to
  undo" stays for five seconds.
- Say less and it writes more: "tell her yes and ask where" becomes a full message for you to check.
- No time to speak? Tap for Yes, No, or one of your own phrases.
- With Chat summaries on, an AI model drafts up to three short replies to the newest message. They wait below the
  fixed answers, and a tap sends the one you pick.
- With Chat summaries on, "Catch up" on the list shows each chat's summary: what is new, in a few lines.
- Your next meeting is the top line of the list. When someone writes "I can do 12:30", your reply can also put
  that meeting on your Google Calendar: you see both before anything goes, and one undo takes back both.
- Everything else works by voice too. From any screen: "open launch crew", "message Sam the demo moved", "mark all
  read". In a chat: "like that". On a reply: "keep for later".
- Channels are there too, each followed by Telegram's sponsored message, as Telegram's terms ask.

**What is different.**

- It is voice first, because it is built on Earshot, the author's opinionated open-source framework for G2 apps. The
  app declares what it can do as actions, and the touchpad, Even's menu and your voice all run those same actions.
  So one hold and one sentence open any chat on your glasses from any screen, or start a message to a person or a
  group there, with no menus to walk, and run whatever the screen in front of you can do: a navigator picks the
  action and its target, and an action that matters asks first.
- It is a real Telegram client, signed in as you, running on your phone. No bot, and no server to host: install,
  sign in, done.
- No AI model reads your messages unless you turn that on. AI turns what *you say* into a message; to open a chat
  by voice the navigator is given your chats' names, never what is in them. Chat summaries, off by default, let you ask for a chat by what it is about, catch up on each chat in a few lines, and pick a reply a model drafted for you; no model ever sends a message.
- Nothing is sent on a model's word: every message, and every calendar entry, shows its exact text and where it
  goes, and only your tap sends it.
- Telegram and Google in one flow, with no server in between: the phone asks Google's calendar itself, and the
  time in a message is read on the phone by rules, not by a model.
- When something is wrong, the glasses say what: "Cannot reach Telegram", "Telegram says wait 2 minutes".
- Measured, not promised: 48 of 50 spoken commands and replies did what was meant on the real model, and 93 of 102
  "say it short" instructions came back as the message that was meant.

**Tracks.** 01 Messaging & News (Telegram), and 04 AI Assistants & Work (Google Calendar; OpenRouter for speech to
text, choosing the action, and writing a message out). Also entered for the Best Telegram integration prize.

**Built on.** Earshot, the author's open-source voice-first framework for G2 apps, begun on 20 November, three days
before the build week, and built further during it; mtcute for Telegram's protocol;
one small Cloudflare Worker that holds the OpenRouter key and Google's client secret, and keeps nothing but a
Google sign-in on its way to the phone, for five minutes at most.

**To be honest about.** What was run where, as the README's "State" says. On the author's own Even G2 and phone,
with his own Telegram account: signing in, reading, a reply by voice, opening a chat by saying its name, and on 0.3.9, with Chat summaries on, the Catch up page and drafted replies below the fixed answers (one answer from that list was sent; whether it was a fixed one or a draft was not noted). In
Even's simulator on his account (26 November): staying signed in, undo, keeping a draft, a like, saving, and saying
so when Telegram could not be reached. With a test Google account in the simulator: connecting, the next meeting, a
meeting added with a reply and taken back with it, and the key renewed an hour later. Measured on the real models
with the sample chats, with the requests typed, not spoken: voice commands, dictated replies and requests for a
chat (41 of 44 holds as meant), and Chat summaries (9 of 11 requests by topic). Not yet tried on the glasses: Google Calendar, and asking for a chat by what it is about. Catch up and drafted replies were built on the last day and are in 0.3.9. Both were run in Even's simulator on the sample chats with the real models, and that run is in the video; both were also seen on the glasses. A message that dictates its own answer can steer a draft, so drafts come after the fixed answers, a draft of three words or more that only repeats words of the message is dropped, and nothing goes without your tap. Google's sign-in is in testing mode: only listed test accounts
can connect.

## Video: 2 minutes 55 seconds

<https://youtu.be/cHQlxldYWdk>, unlisted on the author's YouTube channel. Its only sound is music.

How it was made, on 29 November: the app in Even's simulator, on the built-in sample chats, with the deployed relay
and the real models; the code of version 0.3.8 for all but the two scenes of Catch up and drafted replies, which
are version 0.3.9. Each hold was spoken by a speech synthesizer (Piper) into the simulator's microphone, so
speech-to-text and the navigator answered it, and the picture is the simulator's glasses display, taken as the app
ran. It is not a person's voice, not the glasses' microphone and not a Telegram or Google account: the meeting goes
to the sample calendar. The simulator ran in a time zone where it was late morning, so that the sample day reads
"next 1 PM Design review" and "Today", and a meeting at twelve comes before it. For the two scenes of 0.3.9 the
switch "Chat summaries" had to be on: it is on the phone page, which the simulator's driver cannot touch, so the
page was served with a few added lines that click that switch once. The app's own code was not changed, and the
summaries and drafts on screen are the real models' answers.

Added afterwards: the opening and closing titles, which name Earshot; under the display a line of words with a tag,
EARSHOT for what the framework does and PAPER PLANE for what this app does; a mark beside it for each tap, swipe,
menu choice and hold, with the words said; one drawn picture of a calendar day with the new meeting in it, marked
"Illustration" on screen, since the sample calendar has no screen of its own; and the music. The closing title says
how it was recorded and credits the music: "Deliberate Thought" by Kevin MacLeod (incompetech.com), licensed under
Creative Commons: By Attribution 4.0.

What it shows, in order:

1. The list of chats under the next meeting, and one tap to read Anna.
2. A hold, "Can we make it twelve instead": the reply to check, with "Calendar: Today 12 to 1 PM, Anna", though
   her message said 12:30. Even's menu, opened, with "Send and add" chosen: "Sent and added. Tap to undo".
3. The drawn calendar day, then the list again, whose top line now reads "next 12 PM Anna".
4. From chat to chat by voice: "Open launch crew", "Go to Anna", "Open glasses news", where the channel's post is
   followed by the sponsored message.
5. "Message Anna I am on my way" from the channel: the reply to check, and a tap to send.
6. "Like that": "Like: the top message from someone else? Tap to confirm", and a swipe, which turns it down. "Like
   that" again, and a tap: "Liked".
7. "Tell them yes and ask who is presenting", written out, then sent by a tap.
8. Even's menu on the list, with "Catch up" chosen: each sample chat's title and its summary, and a swipe to read
   on.
9. Launch crew's short answers: Yes, No, Let me check, and below them three replies drafted for the newest
   message. A swipe to the first draft and a tap: it is sent.
10. "Cannot reach Telegram" on a reply (`#trouble=unreachable`), then "Not sent. Tap to try again", and a tap that
    sends it once Telegram is back.

It runs at the app's speed, with cuts: between the scenes that come from different runs (the main run, the run with
Chat summaries on, the staged trouble), where two scenes of the main run were taken out to keep it under three
minutes, and in the last part, over the wait until the staged trouble starts and the wait until it ends. Between one action and the next the script that drove the simulator waited a few seconds, so
that each screen can be read, and in the edit each moment in which the picture stands still was made about a fifth
longer. Nothing that moves was slowed: a hold, the listening and the app's answers take the time they took.

Not in it: real glasses, signing in, asking for a chat by what it is about, and Google sign-in.

## Feature requests (optional, up to five)

From this build week, filed with the description:

1. **Even Hub: a way to test voice in CI.** The simulator needs a sound device to record a hold, so a headless run
   cannot exercise the microphone path without a fake one.
2. **Even Hub: one line in the manifest for a library's inert URLs.** The store check reads every URL in the
   bundle; a protocol library carries link formats it never connects to, and each needed a hand-written exception.
3. **Telegram: test accounts for client developers again.** The test servers no longer take the documented test
   numbers, so a client's sign-in can only be tried on a real account.
4. **Telegram: a clearer answer from my.telegram.org when an app id cannot be created.** "Too many attempts" with
   no time to wait.
5. **OpenRouter: a per-key allow-list of models and a daily cap**, so a key behind a public relay can be limited to
   exactly what the app uses.
