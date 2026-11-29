# Security and privacy review, round 2: paper-plane points at the demo video with music

Focus: Security and privacy. Report only findings in this focus.
Repo /home/jarek/src/paper-plane-video3, branch video-earshot, base main 13dbcde, head: the commit above 6db0ab7 (it adds
only these briefs). Whole diff: git diff 13dbcde..6db0ab7. Since round 1: git diff 1fba117..6db0ab7 -- docs/submission.md.
Read CLAUDE.md, docs/hackathon.md, node_modules/earshot/README.md (its first screen) and the round 1 brief of your
focus, docs/briefs/2026-11-29-video-earshot-security-r1.md: its scope and what to hold the change to still stand.

Work in that worktree at head; read it with git show and git diff. Never edit, commit, install, check out, switch,
reset, stash or clean it, and write nothing inside it. No whole suites, builds or npm run check. Do not start the
simulator or a dev server. Make no request to any outside service. Stop every process you started. Please report
everything in your focus that you would hold the merge for now, in the whole diff.

Round 1: Security and privacy approved. Architecture and Glasses UX each had one finding, the same one: "any action
from any screen" in the new point about Earshot said more than the app does, since only opening a chat, messaging
someone and marking all read are offered on every screen, while a like belongs to a chat and keeping to a reply.
Fixed in 6db0ab7: that point now says a hold opens any chat on the glasses, or starts a message to it, from any screen,
and runs what the screen in front of you can do. The older line of the description that listed "like that" and
"keep for later" as working from any screen had the same fault and now says where each works.

Author's checks at 6db0ab7: npm run check, see the pull request.

Answer: approve or changes needed, then each finding as
F<k> [blocker|should|nit] file:line: what fails, and how to reproduce it. Rule: <proposed rule and check, or none>.
