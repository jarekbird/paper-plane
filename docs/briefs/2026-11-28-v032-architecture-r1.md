# Architecture review, round 1: paper-plane version 0.3.2

Focus: Architecture. Report only findings in this focus.
Repo /home/jarek/src/paper-plane-v032, branch version-0.3.2, base main 482bd46, head: the commit above dc79e1e (it adds
only these briefs). Diff: git diff 482bd46..dc79e1e.
Read CLAUDE.md and docs/ci.md ("Shipping") first.

Work in that worktree at head; read it with git show and git diff. Never edit, commit, install, check out, switch,
reset, stash or clean it, and write nothing inside it. No whole suites, builds or npm run check. Do not start the
simulator or a dev server. Make no request to any outside service. Stop every process you started. Please report
everything in your focus that you would hold the merge for now.

Scope: the whole diff: the version, 0.3.1 to 0.3.2, in app.json, package.json and the lock file's own two entries.
Nothing else. What 0.3.2 holds over 0.3.1: PR #29, the Google sign-in link shown to copy. The docs still name 0.3.1
as the beta that is out, which stays true: nothing is uploaded by this change, and a beta goes to the Even Hub only
on Jarek's word.

Author's checks at dc79e1e: npm run check, 730 tests passed.

Answer: approve or changes needed, then each finding as
F<k> [blocker|should|nit] file:line: what fails, and how to reproduce it. Rule: <proposed rule and check, or none>.
