# Security and privacy review, round 1: paper-plane phone-page sign-up fixes

Focus: Security and privacy. Report only findings in this focus. (Glasses UX here covers the phone page the user sets up on: C5's
spirit, plain short words, and A8.)
Repo /home/jarek/src/paper-plane-signup, branch signup-fixes, base main 98d3020, head: the commit above d7d4691 (it
adds only these briefs). Diff: git diff 98d3020..d7d4691.
Read CLAUDE.md, docs/architecture.md and docs/test-map.md first.

Work in that worktree at head; read it with git show and git diff. Never edit, commit, install, check out, switch,
reset, stash or clean it, and write nothing inside it. No whole suites, builds or npm run check. Do not start the
simulator or a dev server. Make no request to any outside service. Stop every process you started. At most one
targeted test to prove a finding. Please report everything in your focus that you would hold the merge for now.

Scope: the whole diff. Why: Jarek's first run of 0.3.2 on his phone. In the Even app's web view the phone page
showed its controls but none of its text (checkboxes with no names; a blank gap after Send code), and no Telegram
code was found. His phone is in light mode; the page had color-scheme: light dark and no background, and a render
of the dark scheme over white reproduces exactly what he saw, so the page now paints fixed light colours. A
read-only review (Fable) of the sign-up path gave findings F1-F20; this change takes F1 (colours), F2 (a Telegram
RpcError not in the list is named by its code, "Telegram refused this sign-in (CODE)", instead of "Could not reach
Telegram"), F3 (number kept after a refusal, "Asking Telegram…" while waiting), F6 (Use another number and Cancel
stay enabled while busy; both already abort), F7 (a Google code that is not six digits is caught on the phone),
F8 (the code step says where Telegram sent the code, from mtcute's SentCode.type), F9 (how long to wait), F11 (the
country code is said in the text, not only a placeholder), F14 (space above the way-out buttons), F15 (min-width:
0 on inputs), F18 (app.json whitelists Telegram's five web-socket hosts exactly, the same five as
src/telegram/transport.ts, instead of wss://*.web.telegram.org; Even's docs say wildcards are not supported).
Jarek chose by card: Google's link looks like a link, a tap copies it, Copy link beside it, no text box. The
Account interface changes: askCode returns { code: CodePlace } instead of 'code'; SignInError gains a detail
(an RPC error name, A-Z0-9_ only, or the wait in seconds). Left for later on purpose: F4/F5 (pending sign-ins
kept only in memory), F10 (Google testing mode; Jarek's decision), F12, F13, F16, F17, F19, F20.

Author's checks at d7d4691: npm run check, 738 tests passed. New tests fail on the old code (look.test.ts on the
old index.html; the code-place, refusal and wait tests on the old account and model). Rendered in headless
Chromium at 390 px, dark scheme over a white host: all text readable; number kept after "Could not reach
Telegram"; Google step shows the link, Copy link, "Copied. Now paste it in your browser."; empty and five-digit
codes say "Type the six digits from the Google page." without calling the Worker.

Answer: approve or changes needed, then each finding as
F<k> [blocker|should|nit] file:line: what fails, and how to reproduce it. Rule: <proposed rule and check, or none>.
