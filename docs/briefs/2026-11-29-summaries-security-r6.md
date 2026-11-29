# Security and privacy review, round 6: paper-plane chat summaries, off by default

Focus: Security and privacy. Report only findings in this focus.
Repo /home/jarek/src/paper-plane-summaries, branch chat-summaries, base main d66eead, head: the commit above 7c50987
(it adds only these briefs and the note on the loop). Diff of this round: git diff 6588e5c..7c50987. The whole
change: git diff d66eead..7c50987.
Read CLAUDE.md, docs/architecture.md ("Chat summaries are the one exception" and the two paragraphs after it) and
docs/test-map.md first, then the briefs of rounds 1 to 5 of your focus in docs/briefs
(2026-11-29-summaries-*-r1.md to -r5.md), and docs/briefs/2026-11-29-summaries-architecture-loop.md for where the
review stands.

Work in that worktree at head; read it with git show and git diff. Never edit, commit, install, check out, switch,
reset, stash or clean it, and write nothing inside it. No whole suites, builds or npm run check; at most one targeted
test per finding (npx vitest run <file> -t '<case>'). Make no request to any outside service: in particular, never
call the relay. Stop every process you started.

Jarek allowed rounds beyond the fifth. The hackathon is filed today, 29 November, 12:59 Mountain. Please look at the
whole of `src/store.ts` and `src/summaries.ts` in your focus, and report in this round everything you would hold
the merge for. For a finding that needs a storage place of the phone to fail, say how many failures it needs and
what stays where because of it, so its weight can be judged.

Scope: the fixes of round 5, one commit, 7c50987. Round 5: Security approved, Glasses UX approved, Architecture
found two shoulds.

- Architecture F1 (a deletion that failed in one copy was forgotten at the next launch: the newer "deleted" in the
  other copy won, Earshot's write of it over the old copy failed without a word, and the read said "nothing"):
  `readEvery` in `src/store.ts`, when the newest copy says nothing, looks at each copy it read on its own and
  fails the read if one still holds a value. `ChatSummaries.start()` then deletes every copy again, stays off,
  and says so if it cannot. Cases: `src/store.test.ts`, "does not read chat summaries as deleted at the next
  launch while one copy that could not be deleted still holds them"; `src/summaries.test.ts`, "still say at the
  next launch that summaries could not be deleted".
- Architecture F2 (turning on overtook a deletion still going on, and a deletion that then failed left summaries on
  with a warning): `turn(true)` waits for a deletion on its way (`#forgetting`) and is refused when it fails.
  Turning off is still at once. Cases: `src/summaries.test.ts`, "cannot be turned on again while their deletion is
  still going on, and stay off when it then fails", "can be turned on again once their deletion is done".

Author's checks at 7c50987: npm run check, 847 tests passed, both store checks green.

Answer: approve or changes needed, then each finding as
F<k> [blocker|should|nit] file:line: what fails, and how to reproduce it. Rule: <proposed rule and check, or none>.
