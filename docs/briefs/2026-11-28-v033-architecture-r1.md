# Architecture review, round 1: paper-plane version 0.3.3

Focus: Architecture. Report only findings in this focus.
Repo /home/jarek/src/paper-plane-v033, branch version-0.3.3, base main b7e780d, head: the commit above 81aeab5 (it adds
only these briefs). Diff: git diff b7e780d..81aeab5.
Read CLAUDE.md and docs/ci.md ("Shipping") first.

Work in that worktree at head; read it with git show and git diff. Never edit, commit, install, check out, switch,
reset, stash or clean it, and write nothing inside it. No whole suites, builds or npm run check. Do not start the
simulator or a dev server. Make no request to any outside service. Stop every process you started. Please report
everything in your focus that you would hold the merge for now.

Scope: the whole diff: the version, 0.3.2 to 0.3.3, in app.json, package.json and the lock file's own two entries.
Nothing else. What 0.3.3 holds over 0.3.2: PR #32, the phone page sign-up fixes. The docs still name 0.3.2
as the beta that is out, which stays true: nothing is uploaded by this change, and a beta goes to the Even Hub only
on Jarek's word.

Author's checks at 81aeab5: npm run check, 738 tests passed.

Answer: approve or changes needed, then each finding as
F<k> [blocker|should|nit] file:line: what fails, and how to reproduce it. Rule: <proposed rule and check, or none>.
