# Security and privacy review, round 1: paper-plane goes straight to a chat

Focus: Security and privacy. Report only findings in this focus.
Looks for: This change widens what leaves the phone, by Jarek's decision, which is not yours to reopen. Yours is whether the code keeps to it as G5 and S1 now state it, and no further: with every hold the names of the chats on the glasses, and nothing else of them (no message text, no name of anyone who wrote, no unread count or mention mark, no Telegram id, nothing of a chat that is not shown); summaries only while Chat summaries are on; nothing sent because of a model's answer (S5); message text never parsed as a command (S6: a summary is now part of every hold's question while they are on); and that PRIVACY.md and the phone page say all of it truthfully.
Repo /home/jarek/src/paper-plane-nav, branch one-call-nav, base main c855d75, head: the commit above adaffb3 (it adds
only these briefs). Diff: git diff c855d75..adaffb3.
Read CLAUDE.md (G5 and S1 are reworded in this diff), docs/architecture.md ("A chat is reached in one question")
and docs/test-map.md first.

Work in that worktree at head; read it with git show and git diff. Never edit, commit, install, check out, switch,
reset, stash or clean it, and write nothing inside it. No whole suites, builds or npm run check; at most one targeted
test per finding (npx vitest run <file> -t '<case>'). Make no request to any outside service: in particular, never
call the relay. Stop every process you started. Please report everything in your focus that you would hold the
merge for now: the hackathon is filed on 29 November, 12:59 Mountain.

## The decision

Jarek, after trying 0.3.6 on his glasses: "It doesn't feel like I can go straight to a chat with a single navigate
call like I can with T3Code application. Take another look and let's match that more closely." The author showed
him, measured on the real navigator, that it never saw a chat's name here, so that "Sam" or "the chat about lunch"
on the list did nothing, and asked two things by card. His answers: with Chat summaries on, names and summaries go
"with every hold"; with them off, "Send names to the navigator" (he chose this over matching names on the phone
only). In t3-g2 (`src/glasses/controller.ts`) every thread is an option of the navigator's one question, with its
title and a context.

## What was built, all in `src/glasses/app.ts`

- The action "Open chat" offers its chats to the navigator when there is one (`namesGo`): its targets are no
  longer private. `forModel`, which every question passes through, takes each option's Telegram id out as before,
  and now writes a chat's option itself: "Open chat: " and the chat's title, never the list's label with its
  unread count and mention mark, and, only with summaries on, "About: " and the summary as context. It also puts
  the title in place of the label in the screen's "Selected:" line. "Message someone" keeps its chats private.
- One question, as before, is all a hold asks. The answer for a chat's option opens the chat (`router.jump`, so
  only the list is behind it).
- Kept from before: a chat named after "open" or "message" is matched on the phone and no model is asked. New: on
  the list of chats, words that name exactly one shown chat open it from the phone's own match, no model asked.
- A chat that is named but not on the glasses is answered by a new agent, `absent`, with "That chat is not on
  your glasses", since with one chat shown Earshot offers no "Open chat" without a chat.
- The second question of 0.3.6 is gone as a step of its own (`byTopic`, "Finding the chat…", its Lifetime and its
  cancelling: deleted). What is left of it, `chatByWhat`: when summaries are on and the one question left the
  navigator unsure (nothing at Earshot's 0.7), the same call of the model asks once more with the words and only
  the summarised chats, and that answer counts from 0.6, and only if summaries are still on when it comes. It is
  inside the voice turn Earshot owns, so a new hold ends it with the turn.
- In a chat, where a hold is a reply unless the navigator is sure of a command (0.6): an option that opens another
  chat counts only from `NAMED_SURE`, 0.9, unless a command word was said or the words are nothing but that
  chat's name.
- The words of the "something else" option are "A reply to send to the chat on screen" in a chat and Earshot's "Not
  a navigation command" elsewhere; the option that opens a chat without naming one reads "Open a chat, not saying
  which" to the model.
- Without a navigator (scripted speech in the simulator, and most unit tests) no chat is offered by name: Earshot's
  word matcher would take any reply that holds a chat's name for a request.

Rules and words: CLAUDE.md G5 and S1; `src/phone/privacy.ts` and PRIVACY.md (held alike by a test); README,
docs/roadmap.md, docs/architecture.md, docs/submission.md, docs/test-map.md rows G5 and S1.

Tests: `src/glasses/topics.test.ts` is rewritten (one question; what it holds with summaries off and on; the
second question; in a chat, words that name another chat). The three tests that held "no chat name leaves the
phone" now hold what does and what does not: `src/glasses/app.test.ts` ("by voice, from any screen"),
`src/voice.test.ts`, `src/glasses/channel.test.ts`.

## Tried

docs/proof/voice/one-call.md, on the real navigator with the sample chats: 41 of 44 holds as meant; every request
for a chat by name opened it; all 13 dictated replies stayed replies, also those that mention another chat; the 46
commands and replies of the earlier proof run again, 44 as before. The three misses are in the document.

Not tried: real glasses, a real account (about 60 chats in the question instead of 4), speech.

## Odd cases the author went through

| Case | What happens |
|---|---|
| A reply in a chat that mentions another chat ("can you ask Sam") | Stays the reply below 0.9 (test; measured at up to 0.77) |
| Only a chat's name, in a chat ("Sam") | Opens it from 0.6 (test; measured 0.97) |
| A name on the list of chats | Opened by the phone's own match, no model (test) |
| A command names a chat that is not on the glasses | "That chat is not on your glasses" (existing tests) |
| Only one chat on the glasses | Earshot offers no bare "Open chat"; a command naming it picks its own option |
| Summaries turned off | The next question holds no summary (test) |
| Summaries turned off while a second question is on its way | Nothing opens (test) |
| The second question fails | The first answer stands (test) |
| A request by what no chat is about | The second question says none; the glasses ask "Which one?" from the first answer, not "No match": known |
| A chat's title holds odd characters, or two chats share a title | Sent as it is; two options then read alike and the navigator's pick decides: known |
| A hundred chats | A hundred options, under Earshot's 255; with summaries on about 110,000 characters, under its 240,000 |
| No navigator (scripted speech) | Names are not offered; the earlier flow, with its tests, stands |

Author's checks at adaffb3: npm run check, 853 tests passed, both store checks green.

Answer: approve or changes needed, then each finding as
F<k> [blocker|should|nit] file:line: what fails, and how to reproduce it. Rule: <proposed rule and check, or none>.
