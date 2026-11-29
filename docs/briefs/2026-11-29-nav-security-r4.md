# Security and privacy review, round 4: paper-plane goes straight to a chat

Focus: Security and privacy. Report only findings in this focus.
Repo /home/jarek/src/paper-plane-nav, branch one-call-nav, base main c855d75, head: the commit above f3718b0 (it adds
only these briefs). Diff of this round: git diff 04183dc..f3718b0. The whole change: git diff c855d75..f3718b0.
Read CLAUDE.md, docs/architecture.md ("A chat is reached in one question") and docs/test-map.md first, then the
briefs of rounds 1 to 3 of your focus in docs/briefs (2026-11-29-nav-*-r1.md to -r3.md).

Work in that worktree at head; read it with git show and git diff. Never edit, commit, install, check out, switch,
reset, stash or clean it, and write nothing inside it. No whole suites, builds or npm run check; at most one targeted
test per finding (npx vitest run <file> -t '<case>'). Make no request to any outside service: in particular, never
call the relay. Stop every process you started. Please report everything in your focus that you would hold the
merge for now: the hackathon is filed on 29 November, 12:59 Mountain.

Scope: the fix of round 3, one commit, f3718b0. Round 3: Architecture approved, Glasses UX approved, Security found
one blocker; a commit after approval gets a round of every focus.

- Security F1 (leaving out the line that starts with "Selected:" left the second line of a two-line chat name,
  with its unread count, in the question): `forModel` in `src/glasses/app.ts` no longer edits what Earshot wrote
  about the screen. On the screens whose rows are chats (`CHAT_ROWS`: the list of chats, the list to choose a chat
  from, Earshot's "Which one?") the question's `screen` is that screen's own fixed words, the same constants the
  screens give Earshot as their context, and nothing for "Which one?". Case in `src/glasses/topics.test.ts`: "says
  of the screen only its own fixed words where the rows are chats, whatever a chat is called" (a name of two lines,
  on the list and, after the chat was taken off the glasses, on "Which one?").
- Added by the author on the way: an option that opens a chat is now written from `inbox.shown()` at that moment
  or left out of the question, where before an option whose chat was not found was passed on as Earshot made it.
  The author knows no way to reach that state (Earshot makes the options from the same list in the same step), so
  it has no case of its own.

For this round, to end the chain of one-more-way findings in this function: please go through every field of a
question as `forModel` and `chatByWhat` leave it (`words`, `screen`, and for each option `id`, `say`, `context`,
`role`, `action`, `same`), and for each say where its text comes from on every screen of `src/glasses/app.ts`, and
whether anything read from Telegram other than the name of a chat on the glasses (and its summary while summaries
are on) can be in it. The author's own pass: `words` are the user's; `screen` is a fixed constant on screens of
chats and Earshot's line elsewhere, where the rows are the short answers (fixed, or made by rule from the newest
message, as before this change; the user's own phrases are private and Earshot does not name a private row) or
there are no rows; `say` and `context` of an option that opens a chat are written here; every other option's are
the app's fixed words; `target` is taken out of every option; `id` is Earshot's counter.

Author's checks at f3718b0: npm run check, 860 tests passed, both store checks green.

Answer: approve or changes needed, then each finding as
F<k> [blocker|should|nit] file:line: what fails, and how to reproduce it. Rule: <proposed rule and check, or none>.
