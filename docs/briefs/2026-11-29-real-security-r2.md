# Security and privacy review, round 2: paper-plane says Catch up was run on real glasses

Focus: Security and privacy. Report only findings in this focus.
Repo /home/jarek/src/paper-plane-real, branch real-glasses, base main 34a0c95, head: the commit above d7ca808 (it adds only
these briefs). Whole diff: git diff origin/main..d7ca808 -- README.md docs/submission.md. Read the round 1 brief of your
focus, docs/briefs/2026-11-29-real-security-r1.md: its scope and what to hold the text to still stand.

Work in that worktree at head; read it with git show and git diff. Never edit, commit, install, check out, switch,
reset, stash or clean it, and write nothing inside it. No whole suites, builds or npm run check. Do not start the
simulator or a dev server. Make no request to any outside service. Stop every process you started. This text goes
into the filed entry, which closes in about an hour: be quick, and report only what you would hold the merge for.

Round 1: Security and privacy approved. Architecture and Glasses UX had the same finding: README's "Not proven yet"
still listed "Chat summaries on real chats", against the Catch up run on the author's real account. Fixed in d7ca808:
that line now names what is still unproven: Google Calendar from the Even app on a phone, drafted replies and quick
replies on the glasses, and asking for a chat by what it is about on real chats or by voice. Nothing else changed.

Author's checks at d7ca808: npm run check, see the pull request.

Answer: approve or changes needed, then each finding as
F<k> [blocker|should|nit] file:line: what fails, and how to reproduce it. Rule: <proposed rule and check, or none>.
