# Security and privacy review, round 5: paper-plane chat summaries, off by default

Focus: Security and privacy. Report only findings in this focus.
Repo /home/jarek/src/paper-plane-summaries, branch chat-summaries, base main d66eead, head: the commit above bda2f89
(it adds only these briefs). Diff of this round: git diff 7334ca6..bda2f89. The whole change: git diff d66eead..bda2f89.
Read CLAUDE.md, docs/architecture.md ("Chat summaries are the one exception" and the two paragraphs after it) and
docs/test-map.md first, then the briefs of rounds 1 to 4 of your focus in docs/briefs
(2026-11-29-summaries-*-r1.md to -r4.md) for the decision, what the change is and what was fixed before.

Work in that worktree at head; read it with git show and git diff. Never edit, commit, install, check out, switch,
reset, stash or clean it, and write nothing inside it. No whole suites, builds or npm run check; at most one targeted
test per finding (npx vitest run <file> -t '<case>'). Make no request to any outside service: in particular, never
call the relay. Stop every process you started.

This is round 5, the last before Jarek is asked whether to go on (skill review-loop), and he is asleep until the
morning of the day the hackathon is filed (29 November, 12:59 Mountain). Please look at the whole of
`src/store.ts` and `src/summaries.ts` once more in your focus, not only at this round's lines, and report in this
round everything you would hold the merge for. If a finding is about a state that needs two storage failures in a
row on one phone, say so in the finding, so its weight can be judged.

Scope: the fixes of round 4, one commit, bda2f89. Round 4: Glasses UX approved; Architecture and Security found the
same should.

- Architecture F1 and Security F1 (the check that every copy can be read discarded its reads, and the value then
  came from a second read through the store that answers from any copy): `readEvery` in `src/store.ts` reads
  each place once and hands those very results to the store that picks the newest, so a copy that fails later
  cannot change what was read, and a copy that fails then makes the read fail. Cases: `src/store.test.ts`, "takes
  chat summaries from the very reads that showed every copy readable"; `src/summaries.test.ts`, "find another
  account's summaries in a copy that could be read once and then neither read nor deleted".
- Found by the author while fixing it: a read of the summaries did not wait for writes still on their way, so a
  new account could read "nothing" just before the last account's write landed, and leave it. Reads of the
  summaries now stand in the same line as their writes and deletions (`inLine`). The store that picks the newest
  copy also writes it over an older copy while reading; that write is now inside the line too. Case:
  `src/store.test.ts`, "reads chat summaries only after the writes before it are done". The sign-ins' reads are as
  they were: outside the line, from whichever copy answers.

Author's checks at bda2f89: npm run check, 843 tests passed, both store checks green.

Answer: approve or changes needed, then each finding as
F<k> [blocker|should|nit] file:line: what fails, and how to reproduce it. Rule: <proposed rule and check, or none>.
