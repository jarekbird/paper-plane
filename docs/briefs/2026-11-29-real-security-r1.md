# Security and privacy review, round 1: paper-plane says Catch up was run on real glasses

Focus: Security and privacy. Report only findings in this focus.
Repo /home/jarek/src/paper-plane-real, branch real-glasses, base main 34a0c95, head: the commit above f1cc030 (it adds only
these briefs). Diff: git diff origin/main..f1cc030 -- README.md docs/submission.md.

Work in that worktree at head; read it with git show and git diff. Never edit, commit, install, check out, switch,
reset, stash or clean it, and write nothing inside it. No whole suites, builds or npm run check. Do not start the
simulator or a dev server. Make no request to any outside service. Stop every process you started. This text goes
into the filed entry, which closes in about an hour: be quick, and report only what you would hold the merge for.

Scope: the whole diff, docs only and small. Today, on version 0.3.9, on his own Even G2 with his own Telegram
account and the switch "Chat summaries" turned on, Jarek saw "Catch up" in the menu on the list and said it works
("Catch up is in the menu and it also works. Can we now mark the upload as tested on real glasses?"). README
"State" and docs/submission.md (the section on what is judged, and "To be honest about") now list Catch up among
what was done on real glasses. He did NOT see the drafted replies on the glasses (the rows he first took for them
were the fixed short answers, seen while the switch was still off), and Google Calendar and asking for a chat by
what it is about are untried there too: the text must still say so. Hold it to exactly that: nothing but Catch up
moves to "done on real glasses", and the lists of what is not yet tried agree in every place.

Author's checks at f1cc030: npm run check, see the pull request.

Answer: approve or changes needed, then each finding as
F<k> [blocker|should|nit] file:line: what fails, and how to reproduce it. Rule: <proposed rule and check, or none>.
