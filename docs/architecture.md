# Architecture

## Overview

Kept by hand. A change that adds or moves a module, a connection or a data flow updates this picture first, in its
design (skill `develop`). Arrows point from caller to callee. The picture is the rules of `CLAUDE.md`; a box with no
node in the module map below is not built yet.

```mermaid
flowchart TB
  subgraph app["App, in the Even app on the phone · src/"]
    main["src/main.ts<br>waits for the bridge, hands it on"]
    page["Phone page<br>src/phone"]
    glasses["Glasses screens<br>src/glasses"]
    messenger["Interfaces<br>src/messenger.ts"]
    subgraph services["Services, no UI"]
      telegram["src/telegram"]
      google["src/google"]
      voice["src/voice"]
      demo["src/demo<br>sample account, no network"]
    end
    store["src/store.ts"]
    earshot["Earshot<br>Router and Shell: screens, touch, hold, menu<br>Glasses: draws, reads input, records<br>Lifetime, the store's places"]
    bridge["Even SDK bridge"]
  end
  device["G2 glasses"]
  tg["Telegram's servers"]
  gapi["Google's APIs"]
  subgraph ours["Developer's Cloudflare account"]
    worker["Worker · worker/<br>voice, Google sign-in"]
  end
  openrouter["OpenRouter"]

  main --> glasses
  main --> page
  main --> services
  main --> store
  glasses -- "A2" --> messenger
  page -- "A2" --> messenger
  services -. "implement" .-> messenger
  glasses -- "screens: a view and actions each (A7)" --> earshot
  earshot -- "draw, input, microphone (A3)" --> bridge
  store -- "storage (A3)" --> bridge
  bridge <--> device
  telegram -- "session, chats, messages (S1)" --> tg
  google -- "calendar" --> gapi
  google -- "sign-in, picked up once (S7)" --> worker
  voice -- "the sound of a hold, the words heard in it and the names of the chats on the glasses (S1, G5)" --> worker
  voice -. "only with Chat summaries on: new messages of the chats on the glasses, and their summaries with the names (G5)" .-> worker
  worker --> openrouter
  worker -- "sign-in" --> gapi
```

Three things leave the phone for the Worker when the user speaks, and nothing else (S1): the sound, the words and
the names of the chats on the glasses. The OpenRouter key and Google's client secret
live only on the Worker (S3), which stores nothing but a Google sign-in on its way to the phone (S7).

Chat summaries are the one exception, and the user's to turn on (G5): off by default, and built as t3-g2's Thread
summaries. `ChatSummaries` (`src/summaries.ts`, one per account, owned by its session in `src/app.ts`) keeps, only
while they are on, a summary of up to 1,000 characters for each chat on the glasses. `src/app.ts` tells it which
chats those are whenever the list changes, and it takes nothing of any other chat, whoever shows it; a chat that
leaves the glasses loses its summary. It is given a chat's newest message when the list changes and a chat's
messages when the glasses open it, folds what is new into the summary so far with one call of `Summarizer`
(`src/voice/summary.ts`, through the relay), one chat at a time and a chat at most once a minute, and tries a
failed chat again after five. It remembers which messages it read by their time and, for the newest second, their
ids. A message that Telegram will delete by itself is left out (`Message.fleeting`; Telegram API terms, 1.4). Under the same switch it has a `Drafter` (`src/voice/drafts.ts`, or the sample one) draft up to three short
replies to the newest message of a chat the glasses open, when someone else wrote it (`suggest`); the chat's short
answers offer them after the fixed ones (`replies`). Drafts are held in memory for one message at a time, never stored, and never
offered to the navigator.

The setting and the summaries are one entry in the app's store, with the account it belongs to, and it is deleted
the way a sign-in is: only when every copy on the phone is gone (`Kept` in `src/store.ts`). Its reads, writes and
deletions run one after the other, across accounts too, so a write still on its way cannot bring back what was
deleted after it, or be missed by a read. It is read from every copy at once: the value comes from the very reads
that showed each copy readable. Turning summaries off deletes it, and they count as off from that moment, not from
when the deletion is done. Another account, or the sample chats after a sign-out or a sign-in ended elsewhere,
deletes it before keeping its own, also when that is only found out at the next launch. An entry of which any copy
cannot be read is taken for someone's and deleted, in every copy. If a copy cannot be deleted, summaries stay off
and the phone page says so, until a try that works: a copy that still holds them is found again at the next launch,
though the other copy says they are deleted, and they cannot be turned on while a deletion is still going on: a
choice to turn them on waits for it, and counts only if it is still the user's last choice when the deletion is
done.

A chat is reached in one question to the navigator, as a thread is in t3-g2 (`src/glasses/app.ts`). With every hold
the question holds one option per chat on the glasses, "Open chat" and the chat's name, without its unread count
and without its id, and, only with summaries on, the chat's summary as that option's context; the navigator's
answer opens the chat. Everything a question says of a chat is written then, from the chats that are on the glasses
at that moment, and an option that opens a chat is written so or left out. Of a screen whose rows are chats (the
list, the list to choose from, Earshot's "Which one?") the question says only that screen's own fixed words:
Earshot would add the row the cursor is on, in the row's own words, which on "Which one?" are those of an earlier
moment. Two things are kept from before: a chat named after "open" or "message" is matched on the phone and no
model is asked, and "message", whose words after the name become the message, never offers chats to the model. Two
things guard the one question. In a chat, where a hold is a reply unless it is a command, words that only mention
another chat open it only when the navigator is very sure (`NAMED_SURE`), or when they are nothing but its name:
measured, a reply that mentions a chat scores up to 0.77 for going there and a request 0.97 or more. And when
summaries are on and the one question leaves the navigator unsure, the same turn asks once more, with the words and
only the summarised chats, and opens the chat it is then sure of (`chatByWhat`): in the one question a summary
counts for less than in a question of its own. Without a navigator (scripted speech) no chat is offered by name.

Trouble is part of the interfaces, not of a screen: a call of `Messenger` fails with `TroubleError` when Telegram
cannot be reached (the service gives up on a call after fifteen seconds, and asks nothing once the connection has
been gone three) or asks the user to wait, and tells its listeners when Telegram is back. A message the user
confirmed is one attempt, however often it is tried: `send` takes the attempt, and the service gives every try of
it the same identity at Telegram, so a message whose answer was lost does not arrive twice: a later try is
answered with no message, which means sent, with nothing to take back. A sign-in that Telegram
ended from another device is told by `Account.onEnded` in the same step in which the service learns of it and
replaces its connection. Everything the account writes to the phone's store of the sign-in then runs in one line,
one write after the other, and a removal is done only when every copy has answered, so an old removal can never
land on a newer sign-in. The words for both are in
`src/trouble.ts` and `src/phone/signin.ts`; the sample account stages each (`src/demo`, A6).

The number typed to sign in is grouped as it is typed, on the phone, by `src/phone/number.ts` with
libphonenumber-js, which carries its table of countries in the bundle and connects to nothing. The box starts with
the country code of the phone's region, read from the web view's languages; digits without a plus get that code,
unless they already start with it. With a plus the digits are only grouped, never changed.

What reaches the glasses is every chat of the account until the user picks some on the phone, single chats or a
whole Telegram folder; from then on only the picks (`Inbox.shown`). A service reads the first `MOST_CHATS` chats of
Telegram's list, and the phone page says that number. A service
lists the account's folders (`Messenger.folders`) and says for each chat which of them it is in; `src/inbox.ts`
keeps a folder pick by the folder's id and name, and forgets it when the account no longer lists that folder. A
list that was narrowed never widens by itself: when the last pick is forgotten that way the glasses show no chat,
and the phone page says so and offers every chat, until the user chooses.

The calendar is a second service behind `src/messenger.ts`: `Calendar` (the next meeting, add one, take one
back) and `CalendarAccount` (connect, disconnect). `src/google` asks Google's calendar itself; only the sign-in
goes by the Worker, which trades Google's code for it, keeps it in `worker/pairs.ts` for five minutes at most, and
hands it over once for the phone's own secret and the six digits the user typed. `src/agenda.ts` keeps the next
meeting fresh for the screens; `src/when.ts` reads a time out of a message, on the phone, by rules, and out of the
user's reply to it, whose time wins (`meetingIn`).

Every screen is an Earshot screen: a view and a list of actions. Earshot's `Router` holds the stack of screens, its
`Shell` reads the touchpad, runs the action a tap, a swipe, the menu or the voice chose, and its `Glasses` alone
talks to the Even SDK bridge. Timers, listeners, sockets and requests belong to an Earshot `Lifetime` (A4), and code
that owns one awaits through it (A5).

## Module map

Generated from the imports ESLint sees, with the boundaries `eslint.config.js` enforces. Tests are left out. Arrows
point from importer to imported. `npm run check` fails when this is stale; `npm run architecture` regenerates it.

<!-- module-map:start -->
```mermaid
flowchart LR
  _evenrealities_even_hub_sdk["@evenrealities/even_hub_sdk"]
  _mtcute["@mtcute"]
  earshot["earshot"]
  src_account_contract_ts["src/account.contract.ts"]
  src_agenda_ts["src/agenda.ts"]
  src_app_ts["src/app.ts"]
  src_calendar_account_contract_ts["src/calendar-account.contract.ts"]
  src_calendar_contract_ts["src/calendar.contract.ts"]
  src_demo["src/demo"]
  src_drafter_contract_ts["src/drafter.contract.ts"]
  src_glasses["src/glasses"]
  src_google["src/google"]
  src_inbox_ts["src/inbox.ts"]
  src_instruction_ts["src/instruction.ts"]
  src_launch_ts["src/launch.ts"]
  src_main_ts["src/main.ts"]
  src_messenger_contract_ts["src/messenger.contract.ts"]
  src_messenger_ts["src/messenger.ts"]
  src_names_ts["src/names.ts"]
  src_phone["src/phone"]
  src_phrases_ts["src/phrases.ts"]
  src_replies_ts["src/replies.ts"]
  src_store_ts["src/store.ts"]
  src_summaries_ts["src/summaries.ts"]
  src_summary_contract_ts["src/summary.contract.ts"]
  src_telegram["src/telegram"]
  src_trouble_ts["src/trouble.ts"]
  src_turns_ts["src/turns.ts"]
  src_voice["src/voice"]
  src_when_ts["src/when.ts"]
  src_writer_contract_ts["src/writer.contract.ts"]
  src_account_contract_ts --> src_messenger_ts
  src_agenda_ts --> earshot
  src_agenda_ts --> src_messenger_ts
  src_app_ts --> earshot
  src_app_ts --> src_agenda_ts
  src_app_ts --> src_glasses
  src_app_ts --> src_inbox_ts
  src_app_ts --> src_messenger_ts
  src_app_ts --> src_phone
  src_app_ts --> src_phrases_ts
  src_app_ts --> src_store_ts
  src_app_ts --> src_summaries_ts
  src_app_ts --> src_trouble_ts
  src_calendar_account_contract_ts --> src_messenger_ts
  src_calendar_contract_ts --> src_messenger_ts
  src_demo --> earshot
  src_demo --> src_instruction_ts
  src_demo --> src_messenger_ts
  src_drafter_contract_ts --> src_messenger_ts
  src_glasses --> earshot
  src_glasses --> src_agenda_ts
  src_glasses --> src_inbox_ts
  src_glasses --> src_instruction_ts
  src_glasses --> src_messenger_ts
  src_glasses --> src_names_ts
  src_glasses --> src_phrases_ts
  src_glasses --> src_replies_ts
  src_glasses --> src_summaries_ts
  src_glasses --> src_trouble_ts
  src_glasses --> src_when_ts
  src_google --> earshot
  src_google --> src_messenger_ts
  src_google --> src_turns_ts
  src_inbox_ts --> earshot
  src_inbox_ts --> src_messenger_ts
  src_inbox_ts --> src_trouble_ts
  src_main_ts --> _evenrealities_even_hub_sdk
  src_main_ts --> earshot
  src_main_ts --> src_app_ts
  src_main_ts --> src_demo
  src_main_ts --> src_glasses
  src_main_ts --> src_google
  src_main_ts --> src_launch_ts
  src_main_ts --> src_phone
  src_main_ts --> src_store_ts
  src_main_ts --> src_telegram
  src_main_ts --> src_voice
  src_messenger_contract_ts --> src_messenger_ts
  src_phone --> earshot
  src_phone --> src_inbox_ts
  src_phone --> src_messenger_ts
  src_phone --> src_phrases_ts
  src_phone --> src_summaries_ts
  src_phrases_ts --> earshot
  src_store_ts --> earshot
  src_summaries_ts --> earshot
  src_summaries_ts --> src_messenger_ts
  src_summaries_ts --> src_store_ts
  src_summary_contract_ts --> src_messenger_ts
  src_telegram --> _mtcute
  src_telegram --> earshot
  src_telegram --> src_messenger_ts
  src_telegram --> src_turns_ts
  src_trouble_ts --> src_messenger_ts
  src_turns_ts --> earshot
  src_voice --> earshot
  src_voice --> src_instruction_ts
  src_voice --> src_messenger_ts
  src_writer_contract_ts --> src_instruction_ts
  src_writer_contract_ts --> src_messenger_ts
```

Enforced by `eslint.config.js`:

- **A1** src/telegram, src/google, src/voice, src/demo must not import src/glasses, src/phone.
- **A1** src/telegram, src/google, src/voice, src/demo must not import Router, Shell, Glasses, boxes, list, text, FRAME_TAG, Screen, View, RouterOptions, ShellOptions, ShellWords, GlassesOptions, GlassesBridge, Box, Frame, MenuItem, Picture, Brightness, Drawing, DrawOp, Input, HoldSource from earshot.
- **A2** src/glasses, src/phone must not import src/telegram, src/google, src/voice, src/demo.
- **A2** src (but not src/telegram) must not import @mtcute/.
- **A3** src (but not src/main.ts) must not import @evenrealities/even_hub_sdk.
<!-- module-map:end -->
