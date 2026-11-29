# Architecture review, round 1: paper-plane version 0.3.7

Focus: Architecture. Report only findings in this focus.
Repo /home/jarek/src/paper-plane-v037, branch version-0.3.7, base main 84fc269, head: the commit above 303e5fc (it adds
only these briefs). Diff: git diff 84fc269..303e5fc.
Read CLAUDE.md and docs/ci.md ("Shipping") first.

Work in that worktree at head; read it with git show and git diff. Never edit, commit, install, check out, switch,
reset, stash or clean it, and write nothing inside it. No whole suites, builds or npm run check. Do not start the
simulator or a dev server. Make no request to any outside service. Stop every process you started. Please report
everything in your focus that you would hold the merge for now.

Scope: the whole diff: the version, 0.3.6 to 0.3.7, in app.json, package.json and the lock file's own two entries.
Nothing else. What 0.3.7 holds over 0.3.6: PR #44, going straight to a chat. The docs still name 0.3.6 as the beta
that is out, which stays true: nothing is uploaded by this change. Jarek said to ship it when it is reviewed and
merged ("Ship when merged", by card, 28 November, Mountain); the upload follows this merge, by hand, as docs/ci.md
says.

Author's checks at 303e5fc: npm run check, 860 tests passed.

Answer: approve or changes needed, then each finding as
F<k> [blocker|should|nit] file:line: what fails, and how to reproduce it. Rule: <proposed rule and check, or none>.
