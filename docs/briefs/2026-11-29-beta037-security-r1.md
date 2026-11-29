# Security and privacy review, round 1: paper-plane says 0.3.7 is the beta

Focus: Security and privacy. Report only findings in this focus.
Repo /home/jarek/src/paper-plane-beta-037, branch beta-037, base main f0f0935, head: the commit above c9a8201 (it adds
only these briefs). Diff: git diff f0f0935..c9a8201.
Read CLAUDE.md and docs/ci.md ("Shipping") first.

Work in that worktree at head; read it with git show and git diff. Never edit, commit, install, check out, switch,
reset, stash or clean it, and write nothing inside it. No whole suites, builds or npm run check. Do not start the
simulator or a dev server. Make no request to any outside service. Stop every process you started. Please report
everything in your focus that you would hold the merge for now.

Scope: the whole diff: two words in the docs. docs/submission.md line 14 and docs/roadmap.md row 17 said the beta on
the Even Hub is 0.3.6; they now say 0.3.7. The fact behind it, which you cannot check without the Even Hub and need
not: on 29 November (UTC), on Jarek's word ("Ship when merged", by card), build/paper-plane.ehpk packed from main
f0f0935 (version 0.3.7, with Telegram, voice and Google Calendar in it) was uploaded and promoted to beta, and tag
v0.3.7 was pushed on f0f0935. The paragraph "To be honest about" in docs/submission.md is left as it is on purpose:
it is rewritten on the day of filing, after Jarek's run on real glasses.

Author's checks at c9a8201: npm run check, 860 tests passed.

Answer: approve or changes needed, then each finding as
F<k> [blocker|should|nit] file:line: what fails, and how to reproduce it. Rule: <proposed rule and check, or none>.
