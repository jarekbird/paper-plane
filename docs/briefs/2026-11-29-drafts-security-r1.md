# Security and privacy review, round 1: paper-plane drafts replies under the Chat summaries switch

Focus: Security and privacy. Report only findings in this focus.
Repo /home/jarek/src/paper-plane-drafts, branch ai-drafts, base main 8865f9d, head: the commit above de2100b (it adds
only these briefs). Diff: git diff 8865f9d..de2100b.
Read CLAUDE.md first (G5 and S1 are changed by this diff, on Jarek's word quoted in G5), then docs/test-map.md.

Work in that worktree at head; read it with git show and git diff. Never edit, commit, install, check out, switch,
reset, stash or clean it, and write nothing inside it. No whole suites, builds or npm run check; at most one
targeted test to prove a finding. Do not start the simulator or a dev server. Make no request to any outside
service. Stop every process you started. The entry this ships with closes in about two hours: be quick, report
everything in your focus that you would hold the merge for now in ONE round, most serious first, and mark as "nit"
what should not hold it.

What it does. Only while the user's switch "Chat summaries" is on: when the glasses open a chat whose newest
message is from someone else, the text of that one message (cut to 400 characters, no name) goes through the relay
to a model, which drafts up to three short replies (src/voice/drafts.ts; sample counterpart src/demo/drafts.ts;
contract src/drafter.contract.ts). ChatSummaries (src/summaries.ts) owns the gate and the request: suggest() asks,
replies() gives the drafts for that message, held in memory for one message at a time and stored nowhere; turning
the switch off or taking the chat off the glasses ends the request and drops them. The chat's short answers
(the "reply" action in src/glasses/app.ts) start with the drafts that fit one row, marked private so the navigator
is never given their words; a tap sends exactly the text shown, by the path short answers already use. Wiring:
src/app.ts, src/main.ts. Words: CLAUDE.md G5 and S1, src/phone/privacy.ts with PRIVACY.md (held alike by
src/phone/privacy.test.ts), README, docs/architecture.md, docs/test-map.md.

Not in this diff, and coming in another one: a "Catch up" page that shows the summaries.

Author's checks at de2100b: npm run check, 916 tests passed. Not run on real glasses and not yet against the real model.

Answer: approve or changes needed, then each finding as
F<k> [blocker|should|nit] file:line: what fails, and how to reproduce it. Rule: <proposed rule and check, or none>.
