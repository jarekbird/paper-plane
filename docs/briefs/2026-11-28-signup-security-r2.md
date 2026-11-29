# Security and privacy review, round 2: paper-plane phone-page sign-up fixes

Focus: Security and privacy. Report only findings in this focus. (Glasses UX here covers the phone page the user sets up on.)
Repo /home/jarek/src/paper-plane-signup, branch signup-fixes, base main 98d3020, head: the commit above 006f96f (it
adds only these briefs). Round 1 was d7d4691; the briefs of round 1 are docs/briefs/2026-11-28-signup-*-r1.md.
Diff of this round: git diff d7d4691..006f96f -- . ':!docs/briefs'. Whole change: git diff 98d3020..006f96f.
Read CLAUDE.md, docs/architecture.md and docs/test-map.md first.

Work in that worktree at head; read it with git show and git diff. Never edit, commit, install, check out, switch,
reset, stash or clean it, and write nothing inside it. No whole suites, builds or npm run check. Do not start the
simulator or a dev server. Make no request to any outside service. Stop every process you started. At most one
targeted test to prove a finding. Please report everything in your focus that you would hold the merge for now.

Scope: the round-1 findings and their fixes, and anything they broke.
- Architecture F1 (A5 race: "Use another number" enabled while busy let a left attempt's cleanup end a newer
  sign-in): fixed by taking that part of the change back. "Use another number" is disabled while busy again, as
  on main, so no second attempt can start while one is awaited. Google's Cancel stays enabled while busy:
  Connect.code() already shows a sign-in that completed after Cancel as connected (#stayed), and Cancel starts no
  second attempt until the user taps Connect again.
- Architecture F2 / Glasses UX F1 (flash_call and missed_call said "calling with the code"): CodePlace gains
  'missed_call'; both map to it, and the page says "Telegram will call your phone and hang up: the last digits of
  the number that called are the code. You need not answer." Tests in src/telegram/account.test.ts and
  src/phone/signin.test.ts; the contract accepts the new value.
- Glasses UX F2 (waits rounded down): waits now round up to the minute and show hours and minutes, for example
  8940 s is "2 hours 29 minutes", 30 s is "1 minute". Covered by cases in src/phone/signin.test.ts.

Author's checks at 006f96f: npm run check, 739 tests passed.

Answer: approve or changes needed, then each finding as
F<k> [blocker|should|nit] file:line: what fails, and how to reproduce it. Rule: <proposed rule and check, or none>.
