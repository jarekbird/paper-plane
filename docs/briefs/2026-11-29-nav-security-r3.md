# Security and privacy review, round 3: paper-plane goes straight to a chat

Focus: Security and privacy. Report only findings in this focus.
Repo /home/jarek/src/paper-plane-nav, branch one-call-nav, base main c855d75, head: the commit above 4f15227 (it adds
only these briefs). Diff of this round: git diff b200568..4f15227. The whole change: git diff c855d75..4f15227.
Read CLAUDE.md, docs/architecture.md ("A chat is reached in one question") and docs/test-map.md first, then the
briefs of rounds 1 and 2 of your focus in docs/briefs (2026-11-29-nav-*-r1.md, -r2.md).

Work in that worktree at head; read it with git show and git diff. Never edit, commit, install, check out, switch,
reset, stash or clean it, and write nothing inside it. No whole suites, builds or npm run check; at most one targeted
test per finding (npx vitest run <file> -t '<case>'). Make no request to any outside service: in particular, never
call the relay. Stop every process you started. Please report everything in your focus that you would hold the
merge for now: the hackathon is filed on 29 November, 12:59 Mountain.

Scope: the fix of round 2, one commit, 4f15227. Round 2: Architecture approved, Glasses UX approved, Security found
one blocker; a commit after approval gets a round of every focus.

- Security F1 (the question's "Selected:" line, which Earshot writes in the words of the row the cursor is on,
  left with an old unread count when the count had changed since "Which one?" was made, and with the name of a chat
  taken off the glasses meanwhile): `forModel` in `src/glasses/app.ts` leaves that line out on the screens whose
  rows are chats: the list of chats, the list to choose a chat from, and Earshot's "Which one?" (`CHAT_ROWS`). The
  matching of labels that round 1 added (`plain`) is deleted: it could only match a label as it is now. What a
  question says of a chat is now only the option `forModel` writes for it, from `inbox.chat` at that moment.
  Cases in `src/glasses/topics.test.ts`: "says nothing of the row the cursor is on where the rows are chats" (a
  message arrives while "Which one?" is shown) and "says nothing on 'Which one?' of a chat that was taken off the
  glasses while it was shown there".

The author went through what else a question holds, for anything read from Telegram: the screens' own lines are
fixed words; "Like" and "Save" say fixed words and their target ids are taken out; the short answers offered are
the fixed ones and the ones made by rule from the newest message, as before this change, and the user's own
phrases are private; "Mark all read" says fixed words.

On screens whose rows are not chats (the short answers, a reply to check) the "Selected:" line stays, as before
this change.

Author's checks at 4f15227: npm run check, 859 tests passed, both store checks green. On the real navigator after the
fix, 4 holds: "move down" and "choose this one" on the list and "go to Sam" in a chat did the same as before
without the line.

Answer: approve or changes needed, then each finding as
F<k> [blocker|should|nit] file:line: what fails, and how to reproduce it. Rule: <proposed rule and check, or none>.
