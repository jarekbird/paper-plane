# Security and privacy review, round 1: paper-plane shows every chat until some are picked

Focus: Security and privacy. Report only findings in this focus.
Looks for: Anything that weakens the S-rules. Here in particular: more of the account now reaches the glasses by default. Check that nothing more leaves the phone for it: chat names are still matched on the phone and no title, name or message text is in a request to the relay (S1, G5), and that the docs and the phone page say truthfully what is shown.
Repo /home/jarek/src/paper-plane-index, branch chat-index, base main 4498c11, head: the commit above 5f8f183 (it adds
only these briefs). Diff: git diff 4498c11..5f8f183.
Read CLAUDE.md, docs/architecture.md and docs/test-map.md first.

Work in that worktree at head; read it with git show and git diff. Never edit, commit, install, check out, switch,
reset, stash or clean it, and write nothing inside it. No whole suites, builds or npm run check; at most one targeted
test per finding (npx vitest run <file> -t '<case>'). Make no request to any outside service. Stop every process you
started. Please report everything in your focus that you would hold the merge for now: the hackathon is filed on
29 November, 12:59 Mountain, and Jarek films the video from this build.

Running it: skill `simulator`, in a run folder of your own outside the worktree if you run it. The page hash
`#trace&account=sample&trouble=ended` starts signed in to the sample sign-in with nothing picked, for eight seconds:
the author's run (`.sim/index/run.mjs`, screenshots beside it) showed "Paper Plane", "> Anna (2)", "@ Launch crew
(1)", "Glasses news", "Sam". Never sign in to a real account.

Scope: the whole diff. Jarek signed in on his phone and the glasses said "Pick your chats on the phone". Asked by
card what the glasses should list with nothing ticked, he chose "All chats until I pick": every chat, unread first,
then most recent; ticking chats or a folder narrows the list to those. What was built:

- `src/inbox.ts`: `shown()` is the picked chats when there is any pick, else every chat, in both cases the ones
  with something new first and the rest in Telegram's order. `empty` says why a list has nothing: still loading,
  no chat in the account, or picks that name no chat of the account.
- `src/glasses/app.ts`: every use of `inbox.picked()` is now `inbox.shown()` (the list, the targets of "open"
  and "message", "mark all read", "which chat?"); the empty list's words follow `inbox.empty`.
- `src/app.ts`: the phone page's note says what no ticks mean. The sample account keeps its sample picks.
- Tests: `src/phone/model.test.ts` ("what the glasses show", "why the glasses have no chat to show"),
  `src/glasses/app.test.ts` (three cases under "the list of chats"), `src/app.test.ts` (a signed-in account with
  nothing picked now shows its chats).
- Docs: README's feature row, the overview in docs/architecture.md, docs/roadmap.md rows 2 and 3, docs/submission.md
  (one bullet and the filming step), docs/test-map.md row S1.

The author's choices, none of them Jarek's own words; say where you would choose otherwise:

- Unticking the last pick brings every chat back, so the phone page is always the truth: no ticks, every chat.
- A picked folder that the user removes in Telegram is forgotten, as before; if it was the only pick, every chat
  shows again.
- Picks that name only chats the account no longer has show nothing, with "Pick your chats on the phone", so no
  other chat comes on unasked.
- CLAUDE.md's first line still says "the chats you pick at a glance": it is no rule, and a pick still decides.

Checked by the author on Earshot's stand-in glasses, not kept as a test: 62 chats list a screen at a time with
"Paper Plane  1/62" in the title.

Not proven: real glasses, and the list on Jarek's own account (about 60 chats).

Author's checks at 5f8f183: npm run check, 771 tests passed.

Answer: approve or changes needed, then each finding as
F<k> [blocker|should|nit] file:line: what fails, and how to reproduce it. Rule: <proposed rule and check, or none>.
