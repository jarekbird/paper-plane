# Security and privacy review, round 3: paper-plane points at the demo video with music

Focus: Security and privacy. Report only findings in this focus.
Repo /home/jarek/src/paper-plane-video3, branch video-earshot, base main 13dbcde, head: the commit above 3621d2e (it adds
only these briefs). Whole diff: git diff 13dbcde..3621d2e. Since round 2: git diff 6db0ab7..3621d2e -- docs/submission.md.
Read CLAUDE.md, docs/hackathon.md, node_modules/earshot/README.md (its first screen) and the round 1 brief of your
focus, docs/briefs/2026-11-29-video-earshot-security-r1.md: its scope and what to hold the change to still stand.

Work in that worktree at head; read it with git show and git diff. Never edit, commit, install, check out, switch,
reset, stash or clean it, and write nothing inside it. No whole suites, builds or npm run check. Do not start the
simulator or a dev server. Make no request to any outside service. Stop every process you started. Please report
everything in your focus that you would hold the merge for now, in the whole diff.

Round 2: Security and privacy, and Glasses UX approved. Architecture had one finding: the new point about Earshot
said a hold starts a message to any chat, but a channel is read only and a message by voice to it only opens it.
Fixed in 3621d2e: the point now says a hold opens any chat on the glasses from any screen, or starts a message to a
person or a group there. Nothing else changed since round 2.

Author's checks at 3621d2e: npm run check, see the pull request.

Answer: approve or changes needed, then each finding as
F<k> [blocker|should|nit] file:line: what fails, and how to reproduce it. Rule: <proposed rule and check, or none>.
