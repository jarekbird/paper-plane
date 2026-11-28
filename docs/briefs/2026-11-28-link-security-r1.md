# Security and privacy review, round 1: paper-plane Google sign-in link to copy

Focus: Security and privacy. Report only findings in this focus.
Repo /home/jarek/src/paper-plane-link, branch google-link-copy, base main 0f479b8, head: the commit above bfe3145 (it
adds only these briefs). Diff: git diff 0f479b8..bfe3145.
Read CLAUDE.md, docs/architecture.md and docs/test-map.md first.

Work in that worktree at head; read it with git show and git diff. Never edit, commit, install, check out, switch,
reset, stash or clean it, and write nothing inside it. No whole suites, builds or npm run check. Do not start the
simulator or a dev server. Make no request to any outside service. Stop every process you started. At most one
targeted test to prove a finding. Please report everything in your focus that you would hold the merge for now.

Scope: the whole diff. What was found: Jarek, on real G2 glasses with the Even app, tapped "Open Google sign-in" on
the phone page (an <a target=_blank>). The Even app opened Google's page in its own web view, where he could not
scroll to finish, and that view has no way back to the phone page. Even's FAQ says there is no way to open the
system browser from an Even Hub app (hub.evenrealities.com/docs/reference/faq; issue 36 of
even-realities/everything-evenhub), and SDK 0.0.16 has no such call. Jarek chose, by card: show the link as text
with a Copy link button, and reword C3 to allow copying that one link (it holds no secret: pair is a hash of the
phone's own verifier, and pickup needs the verifier and the six digits). The change: src/phone/page.ts (read-only
input with the link, Copy link through navigator.clipboard via the rows' Lifetime, "Press and hold the link to copy
it" when the clipboard is missing or refuses), index.html (input.link style), CLAUDE.md C3, eslint.config.js (C3:
execCommand still refused everywhere; clipboard only in src/phone/page.ts; href and _blank refused in src),
eslint/rules.test.js, docs/test-map.md. Known open point: the verifier lives only in memory, so if the Even app
reloads the page while the user is in Safari, the code cannot be picked up and the user starts again; not changed.

Author's checks at bfe3145: npm run check, 730 tests passed. The old page.ts fails the new check (href, _blank).
In headless Chromium at 390 px: the link shows, no anchor is left, Copy link puts the exact link on the clipboard
and the button says "Copied".

Answer: approve or changes needed, then each finding as
F<k> [blocker|should|nit] file:line: what fails, and how to reproduce it. Rule: <proposed rule and check, or none>.
