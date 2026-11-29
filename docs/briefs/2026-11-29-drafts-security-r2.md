# Security and privacy review, round 2: paper-plane drafts replies under the Chat summaries switch

Focus: Security and privacy. Report only findings in this focus.
Repo /home/jarek/src/paper-plane-drafts, branch ai-drafts, base main 0f3d322 (the branch has merged it), head: the
commit above c034475 (it adds only these briefs). Whole diff: git diff origin/main..c034475. Read the round 1 brief of your
focus, docs/briefs/2026-11-29-drafts-security-r1.md: what the change does and what to hold it to still stand.

Work in that worktree at head; read it with git show and git diff. Never edit, commit, install, check out, switch,
reset, stash or clean it, and write nothing inside it. No whole suites, builds or npm run check; at most one
targeted test to prove a finding. Do not start the simulator or a dev server. Make no request to any outside
service. Stop every process you started. The entry this ships with closes in under two hours: be quick, report
everything in your focus that you would hold the merge for now, most serious first, and mark as "nit" what should
not hold it.

Round 1: Security and privacy approved. Architecture: drafts were keyed by message id only, so an edited message
kept replies made for its old text. Glasses UX: drafts that arrived while the short answers were open were not
shown, and drafts were still offered after the user had answered.

Since round 1:
- A draft belongs to a message's id and text (src/summaries.ts suggest, replies): an edited message gets new ones.
- ChatSummaries tells its listeners when drafts arrive or go, and the glasses redraw on that (the subscription came
  with the Catch up page, merged from main), so drafts appear while the short answers are open.
- Drafts are asked for and offered only for a chat's very newest message (src/glasses/app.ts, the reply action).
- Tried against the real model: it can be steered by a message that dictates its answer. So drafts now come AFTER
  the fixed answers, where the cursor never starts and arriving ones move nothing; the instruction is stricter,
  with examples (src/voice/drafts.ts); and a draft of three words or more that repeats words of the message is
  dropped on the phone (echoes, src/summaries.ts). PRIVACY.md says a draft can be steered and to read it first.
- main is merged in: the Catch up page (src/glasses/app.ts, src/glasses/catchup.test.ts) was reviewed and merged
  on its own and is not part of this review, but tell me if the two meet badly.

Author's checks at c034475: npm run check, see the pull request. Not run on real glasses.

Answer: approve or changes needed, then each finding as
F<k> [blocker|should|nit] file:line: what fails, and how to reproduce it. Rule: <proposed rule and check, or none>.
