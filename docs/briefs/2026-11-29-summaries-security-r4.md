# Security and privacy review, round 4: paper-plane chat summaries, off by default

Focus: Security and privacy. Report only findings in this focus.
Repo /home/jarek/src/paper-plane-summaries, branch chat-summaries, base main d66eead, head: the commit above a206cff
(it adds only these briefs). Diff of this round: git diff b55fc09..a206cff. The whole change: git diff d66eead..a206cff.
Read CLAUDE.md, docs/architecture.md ("Chat summaries are the one exception" and the two paragraphs after it) and
docs/test-map.md first, then the briefs of rounds 1 to 3 of your focus in docs/briefs
(2026-11-29-summaries-*-r1.md to -r3.md) for the decision, what the change is and what was fixed before.

Work in that worktree at head; read it with git show and git diff. Never edit, commit, install, check out, switch,
reset, stash or clean it, and write nothing inside it. No whole suites, builds or npm run check; at most one targeted
test per finding (npx vitest run <file> -t '<case>'). Make no request to any outside service: in particular, never
call the relay. Stop every process you started. Please report everything in your focus that you would hold the
merge for now: the hackathon is filed on 29 November, 12:59 Mountain, and Jarek films the video in the morning.

Scope: the fix of round 3, one commit, a206cff. Round 3: Architecture approved, Glasses UX approved, Security found
one should; a commit after approval gets a round of every focus.

- Security F1 (one copy of the summaries on the phone could not be read, the other was empty, and they were read
  as absent: no deletion, no word, and turning on allowed): `kept(key, everyCopy)` in `src/store.ts` reads every
  place before it answers when `everyCopy` is set, which it is for the summaries only, so one unreadable copy
  makes the entry unreadable. `ChatSummaries.start()` then does what round 2 built for an unreadable store:
  delete every copy, stay off, refuse `turn(true)` while the deletion fails. The Telegram and Google sign-ins are
  read as before, from whichever copy answers. Cases: `src/store.test.ts`, "does not read chat summaries as absent
  while one copy cannot be read"; `src/summaries.test.ts`, "delete every copy before they can be turned on when
  one copy on the phone cannot be read and the other is empty".

Known, and meant: on a phone where one place can never be read, summaries are deleted and off at every launch, and
can be turned on for that launch once the deletion worked.

Author's checks at a206cff: npm run check, 840 tests passed, both store checks green.

Answer: approve or changes needed, then each finding as
F<k> [blocker|should|nit] file:line: what fails, and how to reproduce it. Rule: <proposed rule and check, or none>.
