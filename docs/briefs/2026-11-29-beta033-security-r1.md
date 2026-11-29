# Security and privacy review, round 1: paper-plane says 0.3.3 is the beta

Focus: Security and privacy. Report only findings in this focus.
Repo /home/jarek/src/paper-plane-beta-033, branch beta-033, base main 94f624a, head: the commit above 3b65085 (it adds
only these briefs). Diff: git diff 94f624a..3b65085.
Read CLAUDE.md and docs/ci.md ("Shipping") first.

Work in that worktree at head; read it with git show and git diff. Never edit, commit, install, check out, switch,
reset, stash or clean it, and write nothing inside it. No whole suites, builds or npm run check. Do not start the
simulator or a dev server. Make no request to any outside service. Stop every process you started. Please report
everything in your focus that you would hold the merge for now.

Scope: the whole diff: two words in the docs. docs/submission.md line 14 and docs/roadmap.md row 17 said the beta on
the Even Hub is 0.3.2; they now say 0.3.3. The fact behind it, which you cannot check without the Even Hub and need
not: on 29 November (UTC), on Jarek's word, build/paper-plane.ehpk packed from main 94f624a (version 0.3.3, with Telegram,
voice and Google Calendar in it) was uploaded and promoted to beta, and tag v0.3.3 was pushed on 94f624a. The
paragraph "To be honest about" in docs/submission.md is left as it is on purpose: it is rewritten on the day of
filing, after Jarek's run on real glasses.

Author's checks at 3b65085: npm run check, 738 tests passed.

Answer: approve or changes needed, then each finding as
F<k> [blocker|should|nit] file:line: what fails, and how to reproduce it. Rule: <proposed rule and check, or none>.
