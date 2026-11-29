# Security and privacy review, round 3: paper-plane chat summaries, off by default

Focus: Security and privacy. Report only findings in this focus.
Repo /home/jarek/src/paper-plane-summaries, branch chat-summaries, base main d66eead, head: the commit above 6f70660
(it adds only these briefs). Diff of this round: git diff 104f6e1..6f70660. The whole change: git diff d66eead..6f70660.
Read CLAUDE.md, docs/architecture.md ("Chat summaries are the one exception" and the two paragraphs after it) and
docs/test-map.md first, then the briefs of rounds 1 and 2 of your focus in docs/briefs
(2026-11-29-summaries-*-r1.md, -r2.md) for the decision, what the change is and what was fixed before.

Work in that worktree at head; read it with git show and git diff. Never edit, commit, install, check out, switch,
reset, stash or clean it, and write nothing inside it. No whole suites, builds or npm run check; at most one targeted
test per finding (npx vitest run <file> -t '<case>'). Make no request to any outside service: in particular, never
call the relay. Stop every process you started. Please report everything in your focus that you would hold the
merge for now: the hackathon is filed on 29 November, 12:59 Mountain, and Jarek films the video in the morning.

Scope: the fixes of round 2, one commit, 6f70660. Round 2 had five findings, all shoulds, which are three things;
each has a case that failed before.

- Architecture F1 and Security F1 (a write of the summaries still on its way could land after their deletion):
  every write and deletion of one kept entry now runs one after the other, in `kept()` of `src/store.ts`, which the
  one `Kept` of the app holds for all accounts; the Telegram and Google sign-ins share that code and get the same
  ordering. Case: `src/store.test.ts`, "runs a write and a deletion of one entry one after the other".
- Architecture F2 and Glasses UX F1 (summaries were told to be off only when their deletion was done, so a waiting
  topic question could show the list of chats in between): `ChatSummaries.turn(false)` now tells its listeners
  before it waits for the deletion. Cases: `src/summaries.test.ts`, "are off, and say so to whoever listens, at
  once"; `src/glasses/topics.test.ts`, "is called off the moment chat summaries are turned off, though their
  deletion on the phone is still going on".
- Security F2 (a store that could not be read was taken for an empty one): `start()` takes it for one that holds
  someone's summaries: it deletes, stays off, and `turn(true)` is refused while the deletion fails. Case:
  `src/summaries.test.ts`, "take a phone that cannot be read for one that holds someone's summaries".

docs/architecture.md and docs/test-map.md row S1 say the first two.

Author's checks at 6f70660: npm run check, 838 tests passed, both store checks green.

Answer: approve or changes needed, then each finding as
F<k> [blocker|should|nit] file:line: what fails, and how to reproduce it. Rule: <proposed rule and check, or none>.
