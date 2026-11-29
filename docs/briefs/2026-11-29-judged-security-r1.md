# Security and privacy review, round 1: paper-plane sets itself against what is judged

Focus: Security and privacy. Report only findings in this focus.
Repo /home/jarek/src/paper-plane-judged, branch judged, base main 8865f9d, head: the commit above 901efe5 (it adds only
these briefs). Diff: git diff 8865f9d..901efe5 -- docs/submission.md.
Read CLAUDE.md and docs/hackathon.md ("What is judged") first.

Work in that worktree at head; read it with git show and git diff. Never edit, commit, install, check out, switch,
reset, stash or clean it, and write nothing inside it. No whole suites, builds or npm run check. Do not start the
simulator or a dev server. Make no request to any outside service. Stop every process you started. The entry can
be edited only for about two more hours: please be quick, and report everything in your focus that you would hold
the merge for now, above all any sentence that says more than the app or the repository does.

Scope: the whole diff: one new section of the entry's description in docs/submission.md, "What is judged, and what
answers it", with one point for each of the five things the hackathon scores. It will be put into the filed entry
on DoraHacks once reviewed. Hold each sentence to the code and the docs: how short answers are chosen
(src/replies.ts), what was done on real glasses (README "State"), what undo covers, when a calendar entry is
offered, what runs in CI (docs/ci.md, docs/test-map.md), what a model is given (G5, S1), what is sent only after a
tap (S5), and what voice can do on a screen (A7). The count of tests is the author's, from npm run check today.

Author's checks at 901efe5: npm run check, see the pull request.

Answer: approve or changes needed, then each finding as
F<k> [blocker|should|nit] file:line: what fails, and how to reproduce it. Rule: <proposed rule and check, or none>.
