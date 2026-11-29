# Security and privacy review, round 2: paper-plane says what was run where, as filed

Focus: Security and privacy. Report only findings in this focus.
Repo /home/jarek/src/paper-plane-state, branch filing-state, base main 36b3523, head: the commit above 6053233 (it
adds only these briefs). Diff of this round: git diff 9050247..6053233. The whole change: git diff 36b3523..6053233.
Read round 1's brief of your focus first (docs/briefs/2026-11-29-state-*-r1.md) for the facts behind the words.

Work in that worktree at head; read it with git show and git diff. Never edit, commit, install, check out, switch,
reset, stash or clean it, and write nothing inside it. No whole suites, builds or npm run check. Do not start the
simulator or a dev server. Make no request to any outside service. Stop every process you started. Please report
everything in your focus that you would hold the merge for now: the hackathon is filed today, 29 November, 12:59
Mountain.

Scope: the fixes of round 1, one commit, 6053233. Round 1: Security approved; Architecture and Glasses UX each found
two shoulds, three things in all, all taken:
- README "State": opening a chat by its name on the glasses no longer says "from the list and from inside another
  chat", which Jarek did not confirm for both places.
- README "State" and the submission: the measured 41 of 44 is named for what it counts, "voice commands, dictated
  replies and requests for a chat", and no longer "going straight to a chat in one question".
- The submission now says, as the README does, that the measured requests were typed, not spoken.

Author's checks at 6053233: npm run check, 860 tests passed.

Answer: approve or changes needed, then each finding as
F<k> [blocker|should|nit] file:line: what fails, and how to reproduce it. Rule: <proposed rule and check, or none>.
