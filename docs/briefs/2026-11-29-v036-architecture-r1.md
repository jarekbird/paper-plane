# Architecture review, round 1: paper-plane version 0.3.6

Focus: Architecture. Report only findings in this focus.
Repo /home/jarek/src/paper-plane-v036, branch version-0.3.6, base main e1c4f1a, head: the commit above 770edd0 (it adds
only these briefs). Diff: git diff e1c4f1a..770edd0.
Read CLAUDE.md and docs/ci.md ("Shipping") first.

Work in that worktree at head; read it with git show and git diff. Never edit, commit, install, check out, switch,
reset, stash or clean it, and write nothing inside it. No whole suites, builds or npm run check. Do not start the
simulator or a dev server. Make no request to any outside service. Stop every process you started. Please report
everything in your focus that you would hold the merge for now.

Scope: the whole diff: the version, 0.3.5 to 0.3.6, in app.json, package.json and the lock file's own two entries.
Nothing else. What 0.3.6 holds over 0.3.5: PR #40, chat summaries, off by default. The docs still name 0.3.4 as the
beta that is out; 0.3.5 has been out since earlier today, and the docs are brought up to date in their own change
once 0.3.6 is out. Nothing is uploaded by this change. Jarek said to ship it when it is reviewed and merged ("Ship
both when ready", by card, 28 November, Mountain); the upload follows this merge, by hand, as docs/ci.md says.

Author's checks at 770edd0: npm run check, 850 tests passed.

Answer: approve or changes needed, then each finding as
F<k> [blocker|should|nit] file:line: what fails, and how to reproduce it. Rule: <proposed rule and check, or none>.
