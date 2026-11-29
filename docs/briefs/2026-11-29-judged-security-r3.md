# Security and privacy review, round 3: paper-plane's entry text and video for 0.3.9

Focus: Security and privacy. Report only findings in this focus.
Repo /home/jarek/src/paper-plane-judged, branch judged, base main 8fe8138 (merged in), head: the commit above 6c567fe (it adds
only these briefs). Whole diff: git diff origin/main..6c567fe -- README.md PRIVACY.md docs/submission.md docs/roadmap.md.
Since round 2: git diff eadf08a..6c567fe -- README.md PRIVACY.md docs/submission.md.
Read the round 2 brief of your focus, docs/briefs/2026-11-29-judged-security-r2.md: what to hold the text to still
stands.

Work in that worktree at head; read it with git show and git diff. Never edit, commit, install, check out, switch,
reset, stash or clean it, and write nothing inside it. No whole suites, builds or npm run check. Do not start the
simulator or a dev server. Make no request to any outside service. Stop every process you started. This text goes
into the filed entry, which closes in well under two hours: be quick, and report only what you would hold the merge
for now.

Round 2: all three focuses asked for the same two fixes, both made in 6c567fe:
- Drafts answer a chat's newest message, not "the message in front of you" (docs/submission.md, and README's
  privacy paragraph).
- The echo filter drops only a draft of three words or more that repeats words of the message; the text now says
  exactly that (docs/submission.md, README "State", PRIVACY.md).
Also new since round 2, on Jarek's ask to rebuild the video with the new features:
- The demo video was cut again and has a new link. It now shows the Catch up page and the drafted replies, recorded
  in Even's simulator on the sample chats with the real models on version 0.3.9, in place of three older scenes
  (go home and open a chat by touch; the plain short answer; Keep for later). docs/submission.md "Video" says so,
  lists what it shows in order, says where it is cut, and says how the switch "Chat summaries" was turned on for
  the recording: the phone page was served with a few added lines that click the switch, because the simulator's
  driver cannot touch that page; the app's code was not changed.
- "To be honest about" and README "State" now say both features were run in the simulator with the real models,
  as the video shows, and not on the glasses.
You cannot watch the video and need not: these are the author's facts about it.

Author's checks at 6c567fe: npm run check, see the pull request.

Answer: approve or changes needed, then each finding as
F<k> [blocker|should|nit] file:line: what fails, and how to reproduce it. Rule: <proposed rule and check, or none>.
