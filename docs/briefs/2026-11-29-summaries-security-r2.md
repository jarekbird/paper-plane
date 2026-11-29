# Security and privacy review, round 2: paper-plane chat summaries, off by default

Focus: Security and privacy. Report only findings in this focus.
Repo /home/jarek/src/paper-plane-summaries, branch chat-summaries, base main d66eead, head: the commit above 032f0c7
(it adds only these briefs). Diff of this round: git diff 01d5f88..032f0c7. The whole change: git diff d66eead..032f0c7.
Read CLAUDE.md, docs/architecture.md ("Chat summaries are the one exception", rewritten this round) and
docs/test-map.md first, then round 1's brief of your focus in docs/briefs (2026-11-29-summaries-*-r1.md) for the
decision, what the change is and the table of odd cases.

Work in that worktree at head; read it with git show and git diff. Never edit, commit, install, check out, switch,
reset, stash or clean it, and write nothing inside it. No whole suites, builds or npm run check; at most one targeted
test per finding (npx vitest run <file> -t '<case>'). Make no request to any outside service: in particular, never
call the relay. Stop every process you started. Please report everything in your focus that you would hold the
merge for now: the hackathon is filed on 29 November, 12:59 Mountain, and Jarek films the video in the morning.

Scope: the fixes of round 1, one commit, 032f0c7. All eight findings were taken; each has cases that failed before.

- Security F1, blocker (a chat taken off the glasses was still summarised while its screen stayed open):
  `ChatSummaries.allow(chats)` replaces `only`. It keeps the set; `see` takes nothing of a chat outside it, and
  nothing at all before the first `allow`; a chat that leaves the set loses its summary, its place in the line and
  a fold on its way. `src/app.ts` calls it with the chats on the glasses on every change of the list. Cases:
  `src/summaries.test.ts` "are made only of the chats on the glasses", "give no chat to the model before they were
  told", "are dropped for a chat that leaves the glasses"; `src/glasses/topics.test.ts` "is nothing of a chat that
  is no longer on the glasses, though its screen is still open"; `src/app.test.ts` "drop the summary of a chat the
  user takes off the glasses".
- Security F2 (summaries survived a sign-in ended while the app was closed) and F3 (deletion counted when only one
  storage place took it): the setting and the summaries are now one entry, `{ owner, entries }`, behind `Kept` in
  `src/store.ts` (`summaries`, beside `sessions` and `google`): removing it succeeds only when every place removed
  it. `start()` deletes an entry of another owner, or one it cannot read, before anything is kept, so sign-out, a
  sign-in ended elsewhere and one found ended at the next launch are one path, and `src/app.ts` no longer removes
  anything itself. If a copy cannot be deleted, summaries stay off, `problem` says so, the phone page shows it with
  "Try again", and turning on is refused until a deletion works. Cases: `src/summaries.test.ts` "are one account's
  own", "stay off and say so when another account's summaries cannot be deleted", "say so when turning them off
  could not delete them"; `src/store.test.ts` "counts chat summaries as deleted only when every copy is gone";
  `src/app.test.ts` the three "delete" cases.
- Architecture F1 and Glasses UX F1 (a waiting topic question could open a chat under the user): the question has
  its own Lifetime, ended by a new hold, by any change of screen (`router.onChange`) and by the setting going off;
  an ended question does nothing. Cases: `src/glasses/topics.test.ts`, "a lookup that is still waiting for the
  model" (three).
- Architecture F2 (a message in the same second as the last one summarised was skipped for good): an entry keeps
  the ids of the messages of its newest second with its time; `newText` takes a message of that second it has not
  read. Case: "takes a message that came in the same second".
- Architecture F3 (a failed chat was never tried again by itself): its messages go back in the line and a timer
  wakes it after five minutes. Case: "keep the old summary when the model fails, and give the same messages again".
- Glasses UX F2 (the phone page still said no server of ours ever sees the chats): in a build with voice the
  sentence ends "unless you turn on Chat summaries", in `src/phone/privacy.ts` and PRIVACY.md, held by
  `src/phone/privacy.test.ts`.

Run again by the author: the phone page in the local headless Chromium (`.sim/summaries/page.txt`): off with
nothing kept; ticked, one entry with its owner; still on after a reload; unticked, the entry gone from both places.
Not run in a browser: the page's deletion problem and its "Try again" (the state is covered in
`src/summaries.test.ts`).

Author's checks at 032f0c7: npm run check, 834 tests passed, both store checks green.

Answer: approve or changes needed, then each finding as
F<k> [blocker|should|nit] file:line: what fails, and how to reproduce it. Rule: <proposed rule and check, or none>.
