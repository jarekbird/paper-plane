# Security and privacy review, round 1: paper-plane names its demo video

Focus: Security and privacy. Report only findings in this focus.
Repo /home/jarek/src/paper-plane-video, branch video-link, base main 045c36d, head: the commit above ccff33c (it adds
only these briefs). Diff: git diff 045c36d..ccff33c.
Read CLAUDE.md and docs/hackathon.md first.

Work in that worktree at head; read it with git show and git diff. Never edit, commit, install, check out, switch,
reset, stash or clean it, and write nothing inside it. No whole suites, builds or npm run check. Do not start the
simulator or a dev server. Make no request to any outside service. Stop every process you started. Please report
everything in your focus that you would hold the merge for now.

Scope: the whole diff, docs only. The demo video the hackathon asks for is made and uploaded, unlisted. README gets
one paragraph that links it. In docs/submission.md the table row for the video now holds the link, and the section
"Video" no longer is a script for filming (C2: the replaced script is deleted) but says how the video was made, what
it shows in order, where it was cut and what is not in it. Row 17 of docs/roadmap.md says the video is from the
simulator and is there.

What to hold it to: every sentence about the video must be true of the app as the code has it (screen words, menu
names, the staged trouble of src/demo and src/launch.ts, the sample chats and calendar of src/demo), must not claim
real glasses, a person's voice or a real account, and must agree with README "State" and the rules G5, S1 and S4.
You cannot watch the video and need not: these are the author's facts about it, on 29 November: recorded from Even's
simulator on the sample chats with the deployed relay and the real models; each hold spoken by a speech synthesizer
into the simulator's microphone; the simulator's time zone set so that the sample day is a morning; a line of text
and an input mark added under the picture; no sound; 86 seconds; two cuts, both in the staged-trouble part.

Author's checks at ccff33c: npm run check, see the pull request.

Answer: approve or changes needed, then each finding as
F<k> [blocker|should|nit] file:line: what fails, and how to reproduce it. Rule: <proposed rule and check, or none>.
