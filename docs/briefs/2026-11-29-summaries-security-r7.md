# Security and privacy review, round 7: paper-plane chat summaries, off by default

Focus: Security and privacy. Report only findings in this focus.
Repo /home/jarek/src/paper-plane-summaries, branch chat-summaries, base main d66eead, head: the commit above 4f84382
(it adds only these briefs). Diff of this round: git diff 2e49364..4f84382. The whole change: git diff d66eead..4f84382.
Read CLAUDE.md, docs/architecture.md ("Chat summaries are the one exception" and the two paragraphs after it) and
docs/test-map.md first, then the briefs of earlier rounds of your focus in docs/briefs
(2026-11-29-summaries-*-r1.md to -r6.md), and docs/briefs/2026-11-29-summaries-architecture-loop.md.

Work in that worktree at head; read it with git show and git diff. Never edit, commit, install, check out, switch,
reset, stash or clean it, and write nothing inside it. No whole suites, builds or npm run check; at most one targeted
test per finding (npx vitest run <file> -t '<case>'). Make no request to any outside service: in particular, never
call the relay. Stop every process you started.

Jarek allowed rounds 6 to 10. The hackathon is filed today, 29 November, 12:59 Mountain. Please look at the whole of
`src/summaries.ts`, and at how `src/phone/page.ts` and `src/app.ts` call it, in your focus: every order in which
`start`, `turn(true)`, `turn(false)`, `allow` and `see` can come while a write, a deletion or a summary is on its
way. Report in this round everything you would hold the merge for, and for each finding say whether it needs the
phone's storage to fail, or only to be slow.

Scope: the fix of round 6, one commit, 4f84382. Round 6: all three focuses reported the same should.

- F1 of each (off, then on, then off again while the first deletion was still going on ended on): `turn` records
  the user's last choice (`#wanted`) before anything else, and a `turn(true)` that waited for a deletion goes ahead
  only if "on" is still that choice. Cases in `src/summaries.test.ts`: "end as the user last chose: off, then on,
  then off again while the deletion is still going on stays off, with nothing kept and nothing summarised", and
  "end on when the last of several quick choices was on".
- Added by the author: `ready`, true once `start()` has read what the phone keeps; the phone page's checkbox is
  disabled until then, since `turn` takes no choice before that. Case: "take no choice before they have read what
  the phone keeps".

Author's checks at 4f84382: npm run check, 850 tests passed, both store checks green.

Answer: approve or changes needed, then each finding as
F<k> [blocker|should|nit] file:line: what fails, and how to reproduce it. Rule: <proposed rule and check, or none>.
