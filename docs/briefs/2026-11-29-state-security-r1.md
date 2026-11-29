# Security and privacy review, round 1: paper-plane says what was run where, as filed

Focus: Security and privacy. Report only findings in this focus.
Repo /home/jarek/src/paper-plane-state, branch filing-state, base main 36b3523, head: the commit above 4fa4829 (it
adds only these briefs). Diff: git diff 36b3523..4fa4829.
Read CLAUDE.md, README.md ("State"), docs/submission.md and docs/roadmap.md first.

Work in that worktree at head; read it with git show and git diff. Never edit, commit, install, check out, switch,
reset, stash or clean it, and write nothing inside it. No whole suites, builds or npm run check. Do not start the
simulator or a dev server. Make no request to any outside service. Stop every process you started. Please report
everything in your focus that you would hold the merge for now: the hackathon is filed today, 29 November, 12:59
Mountain, and these are the words the judges read.

Scope: the whole diff, docs only: README "State", the paragraph "To be honest about" in docs/submission.md, and the
State column of rows 1, 4, 5 and 8 of docs/roadmap.md.

The facts behind it, which you cannot check and need not:
- Jarek confirmed by card, on 29 November shortly after midnight Mountain, that on his real glasses with his own
  Telegram he saw "Read and reply by voice" and "Go to a chat by name" work. He did not tick "Calendar" or
  "Summaries or quick replies".
- Signing in with his number and code worked in the Even app on his phone on 28 November (beta 0.3.3).
- The measured results are in docs/proof/voice/one-call.md and docs/proof/chat-summaries/live.md, both already on
  main.
- Everything else the texts say was run (26 November, in the simulator) was already in them before this change.

What to hold the merge for: any sentence that claims more than those facts, says less than them in a way that
misleads, or contradicts another part of the README, the submission, PRIVACY.md or the roadmap. For Security and
privacy also: no personal detail, number or name of a real person in the words.

Author's checks at 4fa4829: npm run check, 860 tests passed.

Answer: approve or changes needed, then each finding as
F<k> [blocker|should|nit] file:line: what fails, and how to reproduce it. Rule: <proposed rule and check, or none>.
