# Security and privacy review, round 1: paper-plane takes the time a reply names

Focus: Security and privacy. Report only findings in this focus.
Looks for: S5 above all: the meeting added must be exactly the one the glasses showed before the tap; S6: message text is untrusted and is only read by fixed rules for a time, never as a command; G5: no model reads the message or the reply for its time; nothing leaves the phone.
Repo /home/jarek/src/paper-plane-calfix, branch reply-time, base main 4229c7f, head: the commit above 68500e7 (it
adds only these briefs). Diff: git diff 4229c7f..68500e7.
Read CLAUDE.md, docs/architecture.md and docs/test-map.md first.

Work in that worktree at head; read it with git show and git diff. Never edit, commit, install, check out, switch,
reset, stash or clean it, and write nothing inside it. No whole suites, builds or npm run check; at most one targeted
test per finding (npx vitest run <file> -t '<case>'). Make no request to any outside service. Stop every process you
started. Please report everything in your focus that you would hold the merge for now: the hackathon is filed
today, 29 November, 12:59 Mountain, and this ships as beta 0.3.8 on Jarek's word once merged.

## The decision

Jarek, on his real glasses: in Sam's chat, Sam's latest message said 2; his reply said "the demo has moved to
four"; "Send and add" added the meeting at 2 PM. By card he chose "Your reply's time wins": if the reply names a
time, that is the meeting's time, on the day the message named unless the reply names one; the calendar line on
the glasses shows it before the tap; without a time in the reply, the message's time as before.

## What was built

- `src/when.ts`: `meetingIn(reply, heard, at)`. It reads the message's time as before (`whenIn`); with none, no
  meeting. Then the reply's: with none, the message's meeting. With one, that hour, on the reply's day if it names
  one, else on the day of the message's meeting; an hour that has passed then offers no meeting (a weekday named
  in the reply moves a week on, as `whenIn` does).
- The rules for an hour now also take words, "one" to "twelve": "at four", "four o'clock", "eleven am", in a
  message and a reply. In a reply only, "to four", "till four", "until four" and "make it four" too, but not
  where a count follows ("2 to 3 minutes", "make it two people") or a number comes right before ("4 to 6").
  "The demo moved to four" in an incoming message is still no time.
- `src/glasses/app.ts`: the reply screen takes `meetingIn(asSaid, heard, now())` where it took
  `whenIn(heard.text, heard.at)`. It reads the words as said, not a message the writer made of them. A reply said
  again makes a new screen, so its time is read again.
- Tests: `src/when.test.ts` (words and "moved" forms; a new describe for `meetingIn`), `src/glasses/calendar.test.ts`
  (the reply's time is shown and added; a reply said again takes its own time). Docs: architecture and README.

## Odd cases the author went through

| Case | What happens |
|---|---|
| Reply with no time ("See you there") | The message's time, as before (test) |
| Reply with a time, no day ("make it four") | That hour on the message's meeting day (tests) |
| Reply with a day and a time ("Friday at 2") | The reply's day and time (test) |
| Reply's hour already passed that day ("make it 8 am" at 9) | No meeting offered (test) |
| A count, not a time ("2 to 3 minutes", "two of us", "make it two people", "Room 4 to 6") | The message's time (tests) |
| Message names no time, reply does ("See you at four") | No meeting, as before (test): offering one is not what was decided |
| The writer turns "tell him the demo moved to four" into a message | The time is read from the words as said |
| "The demo moved to four" written by someone else | Not a time: only a reply moves a time (test) |
| Speech-to-text writes "4" or "four" | Both are read |

Author's checks at 68500e7: npm run check, 887 tests passed. Not run on the glasses or the simulator.

Answer: approve or changes needed, then each finding as
F<k> [blocker|should|nit] file:line: what fails, and how to reproduce it. Rule: <proposed rule and check, or none>.
