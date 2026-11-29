# Security and privacy review, round 1: paper-plane says 0.3.8 is the beta

Focus: Security and privacy. Report only findings in this focus.
Repo /home/jarek/src/paper-plane-beta-038, branch beta-038, base main 9adf737, head: the commit above 70dba69 (it adds
only these briefs). Diff: git diff 9adf737..70dba69.
Read CLAUDE.md and docs/ci.md ("Shipping") first.

Work in that worktree at head; read it with git show and git diff. Never edit, commit, install, check out, switch,
reset, stash or clean it, and write nothing inside it. No whole suites, builds or npm run check. Do not start the
simulator or a dev server. Make no request to any outside service. Stop every process you started. Please report
everything in your focus that you would hold the merge for now.

Scope: the whole diff: three words in the docs. README "State", docs/submission.md line 14 and docs/roadmap.md row
17 named 0.3.7 as the beta on the Even Hub; they now name 0.3.8. The fact behind it, which you cannot check without
the Even Hub and need not: on 29 November, on Jarek's word ("Ship when merged", by card), 0.3.8 was packed from main
9adf737 (with Telegram, voice and Google Calendar in it), uploaded and promoted to beta, and tag v0.3.8 was pushed on
9adf737.

Author's checks at 70dba69: npm run check, 894 tests passed.

Answer: approve or changes needed, then each finding as
F<k> [blocker|should|nit] file:line: what fails, and how to reproduce it. Rule: <proposed rule and check, or none>.
