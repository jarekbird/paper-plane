# Architecture review, round 1: paper-plane version 0.3.4

Focus: Architecture. Report only findings in this focus.
Repo /home/jarek/src/paper-plane-v034, branch version-0.3.4, base main 0b8146c, head: the commit above 59fa012 (it adds
only these briefs). Diff: git diff 0b8146c..59fa012.
Read CLAUDE.md and docs/ci.md ("Shipping") first.

Work in that worktree at head; read it with git show and git diff. Never edit, commit, install, check out, switch,
reset, stash or clean it, and write nothing inside it. No whole suites, builds or npm run check. Do not start the
simulator or a dev server. Make no request to any outside service. Stop every process you started. Please report
everything in your focus that you would hold the merge for now.

Scope: the whole diff: the version, 0.3.3 to 0.3.4, in app.json, package.json and the lock file's own two entries.
Nothing else. What 0.3.4 holds over 0.3.3: PR #35, the phone number grouped as it is typed. The docs still name
0.3.3 as the beta that is out, which stays true: nothing is uploaded by this change. Jarek said to ship 0.3.4 (by
card, 28 November, Mountain); the upload follows this merge, by hand, as docs/ci.md says.

Author's checks at 59fa012: npm run check, 762 tests passed.

Answer: approve or changes needed, then each finding as
F<k> [blocker|should|nit] file:line: what fails, and how to reproduce it. Rule: <proposed rule and check, or none>.
