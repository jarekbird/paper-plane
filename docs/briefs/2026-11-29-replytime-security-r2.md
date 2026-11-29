# Security and privacy review, round 2: paper-plane takes the time a reply names

Focus: Security and privacy. Report only findings in this focus.
Repo /home/jarek/src/paper-plane-calfix, branch reply-time, base main 4229c7f, head: the commit above f7dcf5c (it adds
only these briefs). Diff of this round: git diff bd70331..f7dcf5c. The whole change: git diff 4229c7f..f7dcf5c.
Read round 1's brief of your focus first (docs/briefs/2026-11-29-replytime-*-r1.md) for the decision and the table
of odd cases.

Work in that worktree at head; read it with git show and git diff. Never edit, commit, install, check out, switch,
reset, stash or clean it, and write nothing inside it. No whole suites, builds or npm run check; at most one targeted
test per finding (npx vitest run <file> -t '<case>'). Make no request to any outside service. Stop every process you
started. Please report everything in your focus that you would hold the merge for now: the hackathon is filed
today, 29 November, 12:59 Mountain. Please look at the whole of `src/when.ts` once more, not only this round's lines.

Scope: the fixes of round 1, one commit, f7dcf5c. Round 1: Architecture and Security approved; Glasses UX found two
shoulds, both taken, with cases that failed before:
- "Make it four and I will bring slides" kept the message's 12:30: any "and" or "or" after an hour was taken for a
  count. `NOT_A_TIME` now refuses an hour only when "and", "or" or "to" is followed by another number, digits or
  words (`COUNT`). Cases: `src/when.test.ts` ("Make it four and I will bring slides", "At 3 or so works", "Make
  it two or three of us", "At four or five, not sure") and `src/glasses/calendar.test.ts` ("keeps the reply's
  time when more follows it").
- "Rooms four to six are ours" was read as 6 PM: only a digit before "to" was taken for the start of a count. The
  look-behind now takes a number in words too. Cases: `src/when.test.ts` ("Rooms four to six are ours") and
  `src/glasses/calendar.test.ts` ("keeps the message's time when the reply only counts things").

Known, and meant: in an incoming message, "at 4 to 6" is now no time (it was 4 PM), since "to 6" follows.

Author's checks at f7dcf5c: npm run check, 894 tests passed.

Answer: approve or changes needed, then each finding as
F<k> [blocker|should|nit] file:line: what fails, and how to reproduce it. Rule: <proposed rule and check, or none>.
