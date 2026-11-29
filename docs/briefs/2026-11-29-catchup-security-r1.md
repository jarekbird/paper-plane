# Security and privacy review, round 1: paper-plane shows the chat summaries on a "Catch up" page

Focus: Security and privacy. Report only findings in this focus.
Repo /home/jarek/.t3/worktrees/paper-plane/t3-0cd02fd2-cf9633d26eebbeb1, branch catch-up, base main 8865f9d, head: the commit above ef8a67c (it adds
only these briefs). Diff: git diff 8865f9d..ef8a67c.
Read CLAUDE.md first, then docs/test-map.md.

Work in that worktree at head; read it with git show and git diff. Never edit, commit, install, check out, switch,
reset, stash or clean it, and write nothing inside it. No whole suites, builds or npm run check; at most one
targeted test to prove a finding. Do not start the simulator or a dev server. Make no request to any outside
service. Stop every process you started. The entry this ships with closes in about two hours: be quick, report
everything in your focus that you would hold the merge for now in ONE round, most serious first, and mark as "nit"
what should not hold it.

What it does. The app already keeps, on the phone and only while the user's switch "Chat summaries" is on (G5), a
short summary of each chat on the glasses, used until now only to find a chat by what it is about. This adds one
action on the home list, "Catch up" (menu and voice, A7), offered only while summaries are on and at least one chat
on the glasses has one (A8). It opens a page titled "Catch up": each such chat's title on its own line, then its
summary, a blank line between chats, in the list's order, scrolling as the chat page does; a double tap goes back.
No model call, no network, no storage change: it shows what topics.about(chat) already returns. If summaries are
turned off while the page is open it redraws to "Nothing to catch up on". One line in src/summaries.ts now tells
listeners when a summary is kept, so that the list redraws and offers the action as soon as the first one exists;
the phone page and src/app.ts's feed run on that too.

Another change, in review beside this one, adds reply drafts under the same switch and edits CLAUDE.md, PRIVACY.md
and src/phone; this one touches none of those.

Author's checks at ef8a67c: npm run check, 904 tests passed. Not run in the simulator or on real glasses.

Answer: approve or changes needed, then each finding as
F<k> [blocker|should|nit] file:line: what fails, and how to reproduce it. Rule: <proposed rule and check, or none>.
