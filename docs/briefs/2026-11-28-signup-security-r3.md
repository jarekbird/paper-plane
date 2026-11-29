# Security and privacy review, round 3: paper-plane phone-page sign-up fixes

Focus: Security and privacy. Report only findings in this focus. (Glasses UX here covers the phone page the user sets up on.)
Repo /home/jarek/src/paper-plane-signup, branch signup-fixes, base main 98d3020, head: the commit above ce08156 (it
adds only these briefs). Earlier rounds: docs/briefs/2026-11-28-signup-*-r1.md and -r2.md.
Diff of this round: git diff 006f96f..ce08156. Whole change: git diff 98d3020..ce08156.
Read CLAUDE.md, docs/architecture.md and docs/test-map.md first.

Work in that worktree at head; read it with git show and git diff. Never edit, commit, install, check out, switch,
reset, stash or clean it, and write nothing inside it. No whole suites, builds or npm run check. Do not start the
simulator or a dev server. Make no request to any outside service. Stop every process you started. At most one
targeted test to prove a finding. Please report everything in your focus that you would hold the merge for now.

Scope: the round-2 findings and their fix, and anything it broke. Glasses UX F1 (flash_call needs the whole
caller number) and F2 (missed_call needs the digit count): the app sends auth.sendCode through mtcute with no
codeSettings flags (node_modules/@mtcute/core/highlevel/methods/auth/send-code.js: settings is codeSettings with
only logoutTokens), so allowFlashcall and allowMissedCall are off and Telegram does not choose either delivery for
this app. Rather than word instructions for a case that cannot arise, 'missed_call' is removed from CodePlace and
both flash_call and missed_call map to 'other' ("Telegram sent a code: look in your Telegram app, in the chat
named Telegram, and in your texts."). src/telegram/account.test.ts covers both mappings.

Author's checks at ce08156: npm run check, 738 tests passed.

Answer: approve or changes needed, then each finding as
F<k> [blocker|should|nit] file:line: what fails, and how to reproduce it. Rule: <proposed rule and check, or none>.
