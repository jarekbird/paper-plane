# Security and privacy review, round 2: paper-plane says Catch up was run on real glasses

Focus: Security and privacy. Report only findings in this focus.
Repo /home/jarek/src/paper-plane-real, branch real-glasses, base main 34a0c95, head: the commit above 46d835d (it adds only
these briefs). Whole diff: git diff origin/main..d7ca808 -- README.md docs/submission.md. Read the round 1 brief of your
focus, docs/briefs/2026-11-29-real-security-r1.md: its scope and what to hold the text to still stand.

Work in that worktree at head; read it with git show and git diff. Never edit, commit, install, check out, switch,
reset, stash or clean it, and write nothing inside it. No whole suites, builds or npm run check. Do not start the
simulator or a dev server. Make no request to any outside service. Stop every process you started. This text goes
into the filed entry, which closes in about an hour: be quick, and report only what you would hold the merge for.

Round 1: Security and privacy approved. Architecture and Glasses UX had the same finding: README's "Not proven yet"
still listed "Chat summaries on real chats", against the Catch up run on the author's real account. Fixed: that
line now names what is still unproven.

New since round 1, also in this diff: a few minutes after Catch up, with the switch on, Jarek reported the drafted
replies too ("I am seeing drafts now with it turned on. Does that mark both as tested?"). He then added: "I did send one, but I'm unsure if it's an AI generated draft". So README "State" and
docs/submission.md now say the drafted replies were SEEN on the glasses, below the fixed answers, and that one
answer from that list was sent, without it being noted whether it was a fixed one or a draft. Still not tried on the
glasses, and the text must keep saying so in every place: Google Calendar, and asking for a chat by what it is
about.

Author's checks at 46d835d: npm run check, see the pull request.

Answer: approve or changes needed, then each finding as
F<k> [blocker|should|nit] file:line: what fails, and how to reproduce it. Rule: <proposed rule and check, or none>.
