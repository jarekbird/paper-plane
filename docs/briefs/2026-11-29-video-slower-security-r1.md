# Security and privacy review, round 1: paper-plane points at the final cut of its demo video

Focus: Security and privacy. Report only findings in this focus.
Repo /home/jarek/src/paper-plane-video4, branch video-slower, base main dc5e043, head: the commit above 4e5a3c9 (it adds
only these briefs). Diff: git diff dc5e043..4e5a3c9 -- README.md docs/submission.md.
Read CLAUDE.md and docs/hackathon.md first.

Work in that worktree at head; read it with git show and git diff. Never edit, commit, install, check out, switch,
reset, stash or clean it, and write nothing inside it. No whole suites, builds or npm run check. Do not start the
simulator or a dev server. Make no request to any outside service. Stop every process you started. Please report
everything in your focus that you would hold the merge for now. The entry is filed today: please be quick, and
hold the merge only for what is untrue or unsafe.

Scope: the whole diff, docs only. An earlier round on this branch was stopped unfinished; this is the first full one.

1. The demo video was recorded and cut again, to Jarek's asks: slower, just under the three-minute limit; Even's
   menu shown open instead of only sliding shut; the meeting that "Send and add" makes shown on a drawn calendar
   day and then on the app's own list; a confirmation turned down by a swipe before one confirmed by a tap. It is 2
   minutes 55 seconds, at a new link. README and docs/submission.md give the link and length, and the section
   "Video" says what was added to the picture, what it shows in order, how the pace was made, and what is not in it.
2. Jarek: "Earshot was obviously built partially before the week's window. We can include that in the Readme."
   README's "What existed before 23 November" and the description's "Built on" now say Earshot was begun on 20
   November and built further during the week (its repository was made on 20 November; the tag used here,
   v0.0.63, is of 27 November). docs/hackathon.md asks the README to say what existed before the week.

You cannot watch the video and need not: these are the author's facts about it, on 29 November. Hold the text to
this: every sentence about the video is true of the app as the code has it (screen words, menu names, that a swipe
drops a question and a tap confirms it, that the sample calendar keeps an added meeting and the list's top line
shows the earliest one, the staged trouble), nothing claims real glasses, a person's voice or a real account, the
drawn calendar is called drawn, the link and the length agree in every place, and the length is within the limit.

Author's checks at 4e5a3c9: npm run check, see the pull request.

Answer: approve or changes needed, then each finding as
F<k> [blocker|should|nit] file:line: what fails, and how to reproduce it. Rule: <proposed rule and check, or none>.
