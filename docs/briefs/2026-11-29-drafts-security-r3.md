# Security and privacy review, round 3: paper-plane drafts replies under the Chat summaries switch

Focus: Security and privacy. Report only findings in this focus.
Repo /home/jarek/src/paper-plane-drafts, branch ai-drafts, base main 0f3d322 (merged in), head: the commit above 444b9fa
(it adds only these briefs). Whole diff: git diff origin/main..444b9fa. Since round 2: git diff 73b3b5d..444b9fa.
Read the round 1 and round 2 briefs of your focus in docs/briefs (2026-11-29-drafts-security-r1.md, -r2.md): what the
change does and what to hold it to still stand.

Work in that worktree at head; read it with git show and git diff. Never edit, commit, install, check out, switch,
reset, stash or clean it, and write nothing inside it. No whole suites, builds or npm run check; at most one
targeted test to prove a finding. Do not start the simulator or a dev server. Make no request to any outside
service. Stop every process you started. The entry this ships with closes in well under two hours: be quick, report
only what you would hold the merge for now, and mark as "nit" what should not hold it.

Round 2: Architecture, and Security and privacy approved. Glasses UX had one finding: a draft holding a character
the glasses cannot draw (an emoji) passed the row check, so a tap could send text the user had not seen whole.
Fixed in 444b9fa: a draft is offered only if it fits one row and Earshot's hasGlyph holds for every character of it
(src/glasses/app.ts, the reply action; test in src/glasses/drafts.test.ts). Nothing else changed since round 2.

Author's checks at 444b9fa: npm run check, see the pull request.

Answer: approve or changes needed, then each finding as
F<k> [blocker|should|nit] file:line: what fails, and how to reproduce it. Rule: <proposed rule and check, or none>.
