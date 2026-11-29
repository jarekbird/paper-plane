# Security and privacy review, round 1: paper-plane points at the slower cut of its demo video

Focus: Security and privacy. Report only findings in this focus.
Repo /home/jarek/src/paper-plane-video4, branch video-slower, base main dc5e043, head: the commit above 19d131e (it adds
only these briefs). Diff: git diff dc5e043..19d131e.
Read CLAUDE.md and docs/hackathon.md first.

Work in that worktree at head; read it with git show and git diff. Never edit, commit, install, check out, switch,
reset, stash or clean it, and write nothing inside it. No whole suites, builds or npm run check. Do not start the
simulator or a dev server. Make no request to any outside service. Stop every process you started. Please report
everything in your focus that you would hold the merge for now.

Scope: the whole diff, docs only, and small. Jarek asked for the demo video "at a slightly slower pace" and "within
the time limit" (three minutes, docs/hackathon.md). The video was recorded again: the same scenes in the same order,
with the same titles, tags and music, and with longer waits between one action and the next. It is 2 minutes 14
seconds, at a new link. README and docs/submission.md now give that link and length, and the section "Video" says
that the script waited between actions and that the picture was not slowed down. Everything else in that section
was reviewed and merged today (#52) and still describes the video.

You cannot watch the video and need not: these are the author's facts about it, on 29 November. Hold the change to
this: the link and the length are the same in every place, the length is within the hackathon's limit, and nothing
said about the video became untrue of the app or now claims real glasses, a person's voice or a real account.

Author's checks at 19d131e: npm run check, see the pull request.

Answer: approve or changes needed, then each finding as
F<k> [blocker|should|nit] file:line: what fails, and how to reproduce it. Rule: <proposed rule and check, or none>.
