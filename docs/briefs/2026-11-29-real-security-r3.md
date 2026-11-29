# Security and privacy review, round 3: paper-plane says what was run on real glasses

Focus: Security and privacy. Report only findings in this focus.
Repo /home/jarek/src/paper-plane-real, branch real-glasses, base main 34a0c95, head: the commit above 1535b12 (it adds only
these briefs). Whole diff: git diff origin/main..1535b12 -- README.md docs/submission.md. Since round 2:
git diff af71c3a..1535b12 -- README.md docs/submission.md.

Work in that worktree at head; read it with git show and git diff. Never edit, commit, install, check out, switch,
reset, stash or clean it, and write nothing inside it. No whole suites, builds or npm run check. Do not start the
simulator or a dev server. Make no request to any outside service. Stop every process you started. This text goes
into the filed entry, which closes in under an hour: be quick, and report only what you would hold the merge for.

Round 2: all three focuses approved the text as it then stood: Catch up run on the author's real glasses; drafted
replies seen there; one answer sent, its kind not noted.

Since then one fact was settled. Jarek asked whether the answer he sent from the short answers was a drafted one.
The other end of that chat is a test account the author controls, and what it received shows it: two answers, a
minute apart and minutes after Chat summaries was turned on, neither of them one of the fixed answers of
src/replies.ts, and Jarek had picked them from the list, not spoken them. The short answers hold only fixed
answers, the user's own saved phrases and drafts, so they were drafts. The text now says a drafted reply was
picked on the glasses and arrived in the chat as written, in the three places that said the kind was not noted
or that drafts were only seen. Still not tried on the glasses, and still said so: Google Calendar, and asking for
a chat by what it is about. Hold the text to exactly that.

Author's checks at 1535b12: npm run check, see the pull request.

Answer: approve or changes needed, then each finding as
F<k> [blocker|should|nit] file:line: what fails, and how to reproduce it. Rule: <proposed rule and check, or none>.
