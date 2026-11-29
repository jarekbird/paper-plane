# Security and privacy review, round 1: paper-plane says 0.3.6 is the beta

Focus: Security and privacy. Report only findings in this focus.
Repo /home/jarek/src/paper-plane-beta-036, branch beta-036, base main 0ccad96, head: the commit above 50ee083 (it adds
only these briefs). Diff: git diff 0ccad96..50ee083.
Read CLAUDE.md and docs/ci.md ("Shipping") first.

Work in that worktree at head; read it with git show and git diff. Never edit, commit, install, check out, switch,
reset, stash or clean it, and write nothing inside it. No whole suites, builds or npm run check. Do not start the
simulator or a dev server. Make no request to any outside service. Stop every process you started. Please report
everything in your focus that you would hold the merge for now.

Scope: the whole diff: two words in the docs. docs/submission.md line 14 and docs/roadmap.md row 17 said the beta on
the Even Hub is 0.3.4; they now say 0.3.6. The facts behind it, which you cannot check without the Even Hub and
need not: on 29 November (UTC), on Jarek's word ("Ship both when ready", by card), 0.3.5 was packed from main
d66eead and 0.3.6 from main 0ccad96 (each with Telegram, voice and Google Calendar in it), uploaded and promoted to
beta in that order, and tagged v0.3.5 and v0.3.6. An earlier change that said 0.3.5 (pull request 41) was approved
and then closed unmerged, since 0.3.6 was out before it could go in. The paragraph "To be honest about" in
docs/submission.md is left as it is on purpose: it is rewritten on the day of filing, after Jarek's run on real
glasses.

Author's checks at 50ee083: npm run check, 850 tests passed.

Answer: approve or changes needed, then each finding as
F<k> [blocker|should|nit] file:line: what fails, and how to reproduce it. Rule: <proposed rule and check, or none>.
