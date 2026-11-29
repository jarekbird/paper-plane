# Security and privacy review, round 2: paper-plane goes straight to a chat

Focus: Security and privacy. Report only findings in this focus.
Repo /home/jarek/src/paper-plane-nav, branch one-call-nav, base main c855d75, head: the commit above a46ba4d (it adds
only these briefs). Diff of this round: git diff e4eada4..a46ba4d. The whole change: git diff c855d75..a46ba4d.
Read CLAUDE.md, docs/architecture.md ("A chat is reached in one question") and docs/test-map.md first, then round
1's brief of your focus in docs/briefs (2026-11-29-nav-*-r1.md) for the decision, what the change is and the table
of odd cases.

Work in that worktree at head; read it with git show and git diff. Never edit, commit, install, check out, switch,
reset, stash or clean it, and write nothing inside it. No whole suites, builds or npm run check; at most one targeted
test per finding (npx vitest run <file> -t '<case>'). Make no request to any outside service: in particular, never
call the relay. Stop every process you started. Please report everything in your focus that you would hold the
merge for now: the hackathon is filed on 29 November, 12:59 Mountain. In `src/glasses/app.ts`, please read the
whole of `forModel`, `chatByWhat` and the model's `choose` once more in your focus, not only this round's lines.

Scope: the fixes of round 1, one commit, a46ba4d. All four findings were taken; each has a case that failed before,
but one (see Security F1).

- Security F2, blocker, and Architecture F1 (the second question sent the summaries as they were when the hold
  began, also after summaries were turned off or a chat was taken off the glasses while the first question was on
  its way): `chatByWhat` now takes a function and builds its chats when it sends, from `inbox.shown()` and the
  summaries as they are then, and sends nothing when summaries are off or no shown chat has one. Cases in
  `src/glasses/topics.test.ts`: "asks no second question when summaries were turned off while the first was on its
  way", "asks the second question only about the chats that are on the glasses when it is sent".
- Security F1 (options of Earshot's "Which one?" screen with the list's labels, unread counts and mention marks
  in them): in this version of Earshot the question on that screen holds no option of its own for the candidates,
  only "Move up", "Move down", "Choose this one" and the line "Selected: …", which round 1 already wrote plainly; the
  author could not reproduce a count leaving. `forModel` now puts the plain name in place of a label in every
  option's words and context all the same, and a case holds the screen: "names the chats plainly also on Earshot's
  'Which one?'" (it passed before the change too).
- Glasses UX F1 ("please message Sam I will be late" on the list opened Sam's chat and lost the message): the
  phone's own match of a name on the list runs only when no command word is among the words (`hasCommand` in
  `src/names.ts`); otherwise the navigator is asked, as before this change. Cases: `src/names.test.ts`, "a command
  word among the words"; `src/glasses/topics.test.ts`, "keeps a message that is asked for politely". Run on the
  real navigator after the fix: that hold made the reply "I will be late" to Sam (Message someone 0.77).

Author's checks at a46ba4d: npm run check, 858 tests passed, both store checks green.

Answer: approve or changes needed, then each finding as
F<k> [blocker|should|nit] file:line: what fails, and how to reproduce it. Rule: <proposed rule and check, or none>.
