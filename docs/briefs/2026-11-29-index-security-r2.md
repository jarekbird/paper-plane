# Security and privacy review, round 2: paper-plane shows every chat until some are picked

Focus: Security and privacy. Report only findings in this focus.
Repo /home/jarek/src/paper-plane-index, branch chat-index, base main 4498c11, head: the commit above 173f23a (it adds
only these briefs). Diff of this round: git diff 8a8f0a6..173f23a. The whole change: git diff 4498c11..173f23a.
Read CLAUDE.md, docs/architecture.md and docs/test-map.md first, then round 1's brief of your focus in docs/briefs
(2026-11-29-index-*-r1.md) for what the change is.

Work in that worktree at head; read it with git show and git diff. Never edit, commit, install, check out, switch,
reset, stash or clean it, and write nothing inside it. No whole suites, builds or npm run check; at most one targeted
test per finding (npx vitest run <file> -t '<case>'). Make no request to any outside service. Stop every process you
started. Please report everything in your focus that you would hold the merge for now: the hackathon is filed on
29 November, 12:59 Mountain, and Jarek films the video from this build.

Scope: the fixes of round 1, one commit, 173f23a. Round 1's findings, all shoulds, and what was done:

- Architecture F1 and Security F1 (a removed folder that was the only pick widened the list to the whole account,
  and the folder tests still read `picked()`, which the glasses no longer use): a narrowed list never widens by
  itself. When forgetting a removed folder's pick leaves no pick, `src/inbox.ts` keeps a mark in its place (kept on
  the phone, so it holds across a relaunch); `shown()` is then empty, the glasses say "Pick your chats on the phone",
  and the phone page says why and offers "Show every chat" (`strandedNote` in `src/phone/model.ts`, the button in
  `src/phone/page.ts`). `picks()` never returns the mark, so any pick the user makes replaces it. The folder tests in
  `src/phone/model.test.ts` now read `shown()`, across removal, a reused id and a relaunch, with two new cases (the
  user's own choice brings chats back; other picks stay). docs/test-map.md row S1 and docs/architecture.md say it.
- Glasses UX F1 (pinned chats came first, not the newest): `shown()` and `picked()` order each group, the chats
  with something new and the rest, by the time of the newest message. Case: "has the chat with the newest message
  first".
- Glasses UX F2 ("every chat" stopped at 100 without a word): kept at 100, on purpose, and said. The list is read
  again on every change Telegram reports, and an account can have thousands of chats; this build is filmed
  tomorrow on an account of about 60. The limit is now one constant, `MOST_CHATS` in `src/messenger.ts`, which the
  Telegram service asks for and the phone page's note names ("Paper Plane reads the first 100 chats of your
  Telegram list"); README and docs/architecture.md say it. Case in `src/telegram/messenger.test.ts`: "asks Telegram
  for the first hundred chats". If you hold that the cap must go before this merges, say so as a blocker.

Not run by the author: the phone page with the new note and button in a browser (the words come from a tested
function; the button calls `inbox.pick([])`).

Author's checks at 173f23a: npm run check, 776 tests passed.

Answer: approve or changes needed, then each finding as
F<k> [blocker|should|nit] file:line: what fails, and how to reproduce it. Rule: <proposed rule and check, or none>.
