# Security and privacy review, round 1: paper-plane groups the phone number as it is typed

Focus: Security and privacy. Report only findings in this focus.
Looks for: Anything that weakens the S-rules. Here in particular: the new dependency libphonenumber-js 1.13.15 (pinned exactly in package.json and package-lock.json; read what of it is in the bundle and whether it can connect, store or log), whether the number, or anything derived from it, goes anywhere but to Telegram through the same call as before (S1), whether anything about it is logged (S4), and the read of navigator.languages.
Repo /home/jarek/src/paper-plane-number, branch phone-number-format, base main 5a2d893, head: the commit above 1bf0e38 (it
adds only these briefs). Diff: git diff 5a2d893..1bf0e38.
Read CLAUDE.md, docs/architecture.md and docs/test-map.md first.

Work in that worktree at head; read it with git show and git diff. Never edit, commit, install, check out, switch,
reset, stash or clean it, and write nothing inside it. No whole suites, builds or npm run check; at most one targeted
test per finding (npx vitest run src/phone/number.test.ts -t '<case>'). Make no request to any outside service. Stop
every process you started. Please report everything in your focus that you would hold the merge for now: the
hackathon is filed on 29 November, 12:59 Mountain.

Running it: the Even simulator cannot type into the phone page. The author ran the page in a local headless Chromium
with a stand-in bridge, on the sample sign-in (`#account=sample`), with every host but 127.0.0.1 unresolvable:
`.sim/number/vite.config.mjs` (port 5237), `.sim/number/run.mjs`, its console in `.sim/number/console.txt` and
screenshots in `.sim/number/shots`. To run it yourself, copy those two files to a folder of your own outside the
worktree, change the port and the paths, and stop the server and the browser after. Never sign in to a real account.

Scope: the whole diff. Jarek asked on 28 November: "Can we auto format the inputted phone number?" What was built:

- `src/phone/number.ts` (new, pure, no DOM): `typedNumber(text, caret, region)` gives the text to show and where
  the caret goes; `regionOf(languages)` reads the phone's region; `dialOf(region)` is its country code;
  `numberGiven(text, region)` is what Send code hands on. Tests: `src/phone/number.test.ts`.
- `src/phone/page.ts`: the number box starts with `dialOf(region)`, is rewritten on every `input` event through
  the screen's Lifetime (A4), and Send code passes `numberGiven`. `src/phone/signin.ts` is unchanged: the number
  goes to Telegram through `Account.askCode` as before, now with spaces between its groups, which the Telegram
  library removed before and removes now.
- `package.json`, `package-lock.json`: libphonenumber-js 1.13.15, imported as `libphonenumber-js/min`.
- `docs/architecture.md` (a paragraph on it) and `README.md` (the library named under what existed before).

The author's choices, none of them Jarek's own words; say where you would choose otherwise:

- The number is always shown the international way, plus first, so what is on screen is what Telegram gets.
- The box starts with the country code of the phone's region, only when a language of the web view names a region.
- Digits without a plus get the region's code, unless they start with that code already; with no region they are
  read as starting with the country code, which is how Telegram reads them.
- With a plus, digits are grouped and never changed.

Odd cases the author went through (each has a case in the test file unless it says otherwise):

| Case | What happens |
|---|---|
| Send code on the untouched country code | Treated as empty: the page says to check the number, Telegram is not asked |
| The guess of the region is wrong | The user deletes the code and types their own with a plus; nothing is added to it |
| No language names a region | The box starts empty with the example in it; digits get a plus in front |
| A national number filled in by the phone, or typed | Gets the region's code; a leading 0 or 1 that only dials inside the country goes |
| Digits that start with the region's code, no plus | Read as having it, not given it twice |
| One 0, or 00 and a country code, typed first | Shown as typed until the next digits say what it is |
| A whole number with its plus pasted after the code in the box | Replaces the code |
| A plus hit by mistake at the end | Dropped. In the middle, with digits after it: the number restarts there (no test; known) |
| The user types the country code again after the one in the box | Shown twice, as typed; Telegram refuses it and the page says to check the number (no test; known) |
| More digits than the country has | Shown ungrouped; no digit is lost |
| Letters, punctuation, digits in another script | Letters and punctuation go, the digits become 0 to 9 |
| A digit deleted or typed in the middle | The caret stays after the digit it was after |
| Backspace over a space | The caret steps over it, so the next backspace takes a digit |
| A person in one country whose national number starts with their own country code and who leaves out both the plus and the leading 0 | Read as having the country code: wrong, and shown, so they can see it (no test; known) |

Not proven: the Even app's web view on a real phone (which languages it reports, and whether it lets a page set the
caret while typing). The run above was Chromium.

Author's checks at 1bf0e38: npm run check, 758 tests passed. The page's script grows from 290 kB to 431 kB (95 kB to
129 kB gzipped).

Answer: approve or changes needed, then each finding as
F<k> [blocker|should|nit] file:line: what fails, and how to reproduce it. Rule: <proposed rule and check, or none>.
