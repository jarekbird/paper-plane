# Security and privacy review, round 1: paper-plane chat summaries, off by default

Focus: Security and privacy. Report only findings in this focus.
Looks for: This change is a decided exception to G5 and S1; the decision is Jarek's and is not yours to reopen. Yours is whether the code keeps to the exception as the reworded rules state it, and no further: that nothing read from Telegram leaves the phone while the setting is off; that while it is on only the chats on the glasses are summarised, and names and summaries leave only with a request the phone could not match by name; that the summaries are deleted when it is turned off, on sign-out and when a sign-in is ended elsewhere; that nothing of a chat is in a log or an error (S4); that a summary can never cause a send (S5, S6); that the Worker is untouched and keeps nothing (S7); and that PRIVACY.md and the phone page say all of it truthfully.
Repo /home/jarek/src/paper-plane-summaries, branch chat-summaries, base main d66eead, head: the commit above fff77ce
(it adds only these briefs). Diff: git diff d66eead..fff77ce.
Read CLAUDE.md (G5 and S1 are reworded in this diff), docs/architecture.md ("Chat summaries are the one exception")
and docs/test-map.md first.

Work in that worktree at head; read it with git show and git diff. Never edit, commit, install, check out, switch,
reset, stash or clean it, and write nothing inside it. No whole suites, builds or npm run check; at most one targeted
test per finding (npx vitest run <file> -t '<case>'). Make no request to any outside service: in particular, never
call the relay. Stop every process you started. Please report everything in your focus that you would hold the
merge for now: the hackathon is filed on 29 November, 12:59 Mountain, and Jarek films the video in the morning.

## The decision

Jarek asked for the chat index on the glasses and to "mimic the T3 Code glasses application in how summaries of
threads are stored (with the included config toggle) so that navigation is more intelligent". The author laid out
that this collides with G5 and S1 and with Telegram's API terms, 1.5 (quoted to him), and offered a way with no
model. By card he answered: "We would modify these rules and follow T3Glasses patterns here". So G5 and S1 are
reworded, with his words in G5. t3-g2's pattern is `src/t3/summaries.ts` in jarekbird/t3-g2: off until turned on;
new messages folded by the relay's model into a summary of up to 1,000 characters; kept on the phone; given to the
navigator.

## What was built

- `src/summaries.ts`, `ChatSummaries` (a port of t3-g2's `ThreadSummaries`): the setting (`on`, `turn`),
  one summary per chat for one account, kept in the app's store under that account's key. `see(chat, messages)`
  queues what was seen; one chat is folded at a time, a chat at most once a minute, a failed chat again after five.
  `turn(false)` deletes everything and calls off a fold on its way. `only(chats)` drops chats no longer shown.
- `src/messenger.ts`: the `Summarizer` interface; `Message.fleeting` for a message Telegram will delete by
  itself (`src/telegram/map.ts`, from the library's `ttlPeriod`), which is never summarised.
- `src/voice/summary.ts`: the summariser through the relay's existing route `/api/v1/chat/completions` with
  `mistralai/mistral-nemo`, both already allowed by the Worker: `worker/` is untouched and nothing is deployed.
  `src/demo/summary.ts` is its sample counterpart; `src/summary.contract.ts` runs against both (A6).
- `src/app.ts`: one `ChatSummaries` per account session; it is fed the newest message of each chat on the
  glasses when the list changes; an account's summaries are removed from the phone when it signs out or its sign-in
  is ended elsewhere.
- `src/glasses/app.ts`: an opened chat's messages are given to the summaries. `byTopic`: when "open" or
  "message" was said, the phone matched no chat by name, summaries are on and more than the command was said, the
  glasses say "Finding the chat…" and ask the navigator's model one question: the words, and one option per shown
  chat with its name and, as context, its summary. At 0.6 or more that chat opens; otherwise, or if the model
  cannot be asked, the "Which chat?" list comes as before. The measured voice flow is otherwise untouched.
- `src/phone/page.ts`, `src/phone/privacy.ts`: a "Chat summaries" section with one checkbox, only in a build
  that has a summariser; the words of "What leaves this phone", the same in PRIVACY.md (a test holds them alike).
- `src/main.ts`: the summariser behind the relay; with scripted speech (`#say=`), the sample one.
- Docs: CLAUDE.md G5 and S1, docs/test-map.md rows G5, S1, S6, A6, docs/architecture.md, README, docs/roadmap.md,
  docs/submission.md, docs/proof/chat-summaries/live.md.

## Tried

- On the real models, sample chats only, 32 calls: docs/proof/chat-summaries/live.md. Nine of eleven requests did
  what was meant, none opened a chat that had nothing to do with it, and a message telling the model to obey it
  was neither obeyed nor repeated.
- The phone page in a local headless Chromium with every host but 127.0.0.1 unresolvable, on the sample chats with
  the sample summariser (`#say=hello`): off at first with nothing kept; ticked, three summaries kept; still on
  after a reload; unticked, the values gone. Console: `.sim/summaries/page.txt`, screenshots beside it.
- Not tried: real glasses, a real account, the topic question with a hundred chats (its size is bounded:
  `MOST_CHATS` chats of at most 1,000 characters each, under the navigator's limit), and speech.

## Odd cases the author went through

| Case | What happens |
|---|---|
| Summaries off (the default) | Nothing is summarised, kept or asked: tests in summaries, app and topics |
| A chat said by name, summaries on | Matched on the phone, no model asked (test) |
| Only "open the chat" was said | The list at once, no model asked (test) |
| The model is unsure, or fails | The list to choose from (tests) |
| The user moved on before the answer | Nothing jumps (test, A5) |
| "Message the one about the trip that I am late" | The chat opens; the message is not taken from those words: known |
| Sixty chats when it is turned on | One newest message per chat, one chat at a time; about a minute in all |
| A chat's list entry and its opened messages both seen while it waits | Merged by message id (test) |
| A message that deletes itself | Never summarised (test); one edited or deleted by hand later stays in a summary until the setting is turned off and on: PRIVACY.md says so |
| A chat no longer on the glasses | Its summary is dropped, also if it waits or is being folded (test) |
| A message that orders the model about | The instruction calls messages data; a poisoned summary can at worst open the wrong chat, never send (S5) |
| Turned off during a fold | The fold is called off and changes nothing (test) |
| Sign-out, or the sign-in ended elsewhere | That account's summaries are removed from the phone; the setting stays (tests) |
| Two accounts on one phone | Each has its own key (test) |
| A build without voice | No setting, no summariser (A8; test in app, words in privacy) |
| The setting is one for the phone, so it also covers the sample chats | Sample text goes to the model when on: no one's data |

Author's checks at fff77ce: npm run check, 822 tests passed, both store checks green.

Answer: approve or changes needed, then each finding as
F<k> [blocker|should|nit] file:line: what fails, and how to reproduce it. Rule: <proposed rule and check, or none>.
