# Security and privacy review, round 2: paper-plane groups the phone number as it is typed

Focus: Security and privacy. Report only findings in this focus.
Repo /home/jarek/src/paper-plane-number, branch phone-number-format, base main 5a2d893, head: the commit above 580269b (it
adds only these briefs). Diff of this round: git diff f9d9312..580269b. The whole change: git diff 5a2d893..580269b.
Read CLAUDE.md, docs/architecture.md and docs/test-map.md first, then round 1's brief of your focus in docs/briefs
(2026-11-29-number-*-r1.md) for what the change is, how the author ran it and the table of odd cases.

Work in that worktree at head; read it with git show and git diff. Never edit, commit, install, check out, switch,
reset, stash or clean it, and write nothing inside it. No whole suites, builds or npm run check; at most one targeted
test per finding (npx vitest run src/phone/number.test.ts -t '<case>'). Make no request to any outside service. Stop
every process you started. Please report everything in your focus that you would hold the merge for now: the
hackathon is filed on 29 November, 12:59 Mountain.

Scope: the fixes of round 1, one commit, 580269b. Round 1: Architecture approved, Security and privacy approved,
Glasses UX found two shoulds. Their fixes, each with cases in src/phone/number.test.ts that failed before:

- F1, a forward delete stuck on a space: `typedNumber` takes a fourth argument, `forward`, and then puts the caret
  past the spaces after it; `src/phone/page.ts` sets it from the `input` event's `inputType`
  (`deleteContentForward`). Case: "steps past a space deleted forwards".
- F2, a number typed whole after the country code in the box came out with the code twice: a plus typed while
  the box holds only the region's country code starts the number over (before, only a plus with digits after it
  did, which is the pasted number). Case: "starts over at a plus typed after the untouched country code". And the
  words above the box: with a country code in the box they now say to type the number after it, or to change it
  (`numberHint`, cases under "what the page asks for"); with an empty box they are as before.

Still as round 1's table says, on purpose: the country code typed again without a plus after the one in the box is
shown twice, as typed; a plus in the middle of a number with digits after it starts the number over there.

The author ran the page again in the local headless Chromium (console in `.sim/number/console.txt`): on en-US the
words name +1; "+1 555…" typed key by key after the +1 shows "+", "+1", "+1 5" … and ends as the grouped number;
three forward deletes from after the area code take the space's place once and then one digit each.

Author's checks at 580269b: npm run check, 762 tests passed.

Answer: approve or changes needed, then each finding as
F<k> [blocker|should|nit] file:line: what fails, and how to reproduce it. Rule: <proposed rule and check, or none>.
