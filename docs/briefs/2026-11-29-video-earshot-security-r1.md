# Security and privacy review, round 1: paper-plane points at the demo video with music

Focus: Security and privacy. Report only findings in this focus.
Repo /home/jarek/src/paper-plane-video3, branch video-earshot, base main 13dbcde, head: the commit above 1fba117 (it adds
only these briefs). Diff: git diff 13dbcde..1fba117.
Read CLAUDE.md, docs/hackathon.md and node_modules/earshot/README.md (its first screen) first.

Work in that worktree at head; read it with git show and git diff. Never edit, commit, install, check out, switch,
reset, stash or clean it, and write nothing inside it. No whole suites, builds or npm run check. Do not start the
simulator or a dev server. Make no request to any outside service. Stop every process you started. Please report
everything in your focus that you would hold the merge for now.

Scope: the whole diff, docs only. Jarek chose another cut of the demo video (by card): 95 seconds, with music, and
with more about Earshot, which he calls what makes the entry different: "an opinionated G2 glasses application
framework that puts voice first". README's video paragraph and the row and section "Video" of docs/submission.md now
name that cut, say what was added to the picture, list what it shows in order and credit the music. The
description's "What is different" in docs/submission.md gets a first point about Earshot.

What to hold it to: every sentence about the video must be true of the app as the code has it (screen words, menu
names, the staged trouble, the sample chats and calendar of src/demo; that a chat named in a hold opens from another
chat), every sentence about Earshot must be true of Earshot as its README and this app's use of it have it, nothing
may claim real glasses, a person's voice or a real account, and all of it must agree with README "State" and the
rules G4, G5, S1, S4 and S5. You cannot watch the video and need not: these are the author's facts about it, on 29
November: recorded from Even's simulator on the sample chats with the deployed relay and the real models; each hold
spoken by a speech synthesizer into the simulator's microphone; the simulator's time zone set so that the sample
day is a morning; titles, a tagged line of words, an input mark and music added afterwards; 95 seconds; two cuts,
both in the staged-trouble part; the music is a track under Creative Commons Attribution 4.0, credited in the
video, on its page and here.

Author's checks at 1fba117: npm run check, see the pull request.

Answer: approve or changes needed, then each finding as
F<k> [blocker|should|nit] file:line: what fails, and how to reproduce it. Rule: <proposed rule and check, or none>.
