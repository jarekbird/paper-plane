# Security and privacy review, round 1: paper-plane says 0.3.2 is the beta

Focus: Security and privacy. Report only findings in this focus.
Repo /home/jarek/src/paper-plane-beta-032, branch beta-032, base main 0fca7c4, head: the commit above 987e72a (it adds
only these briefs). Diff: git diff 0fca7c4..987e72a.
Read CLAUDE.md and docs/ci.md ("Shipping") first.

Work in that worktree at head; read it with git show and git diff. Never edit, commit, install, check out, switch,
reset, stash or clean it, and write nothing inside it. No whole suites, builds or npm run check. Do not start the
simulator or a dev server. Make no request to any outside service. Stop every process you started. Please report
everything in your focus that you would hold the merge for now.

Scope: the whole diff: two words in the docs. docs/submission.md line 14 and docs/roadmap.md row 17 said the beta on
the Even Hub is 0.3.1; they now say 0.3.2. The fact behind it, which you cannot check without the Even Hub and need
not: on 28 November, on Jarek's word, build/paper-plane.ehpk packed from main 0fca7c4 (version 0.3.2, with Telegram,
voice and Google Calendar in it) was uploaded and promoted to beta, and tag v0.3.2 was pushed on 0fca7c4. The
paragraph "To be honest about" in docs/submission.md is left as it is on purpose: it is rewritten on the day of
filing, after Jarek's run on real glasses.

Author's checks at 987e72a: npm run check, 730 tests passed.

Answer: approve or changes needed, then each finding as
F<k> [blocker|should|nit] file:line: what fails, and how to reproduce it. Rule: <proposed rule and check, or none>.
