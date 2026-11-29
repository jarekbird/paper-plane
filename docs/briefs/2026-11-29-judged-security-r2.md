# Security and privacy review, round 2: paper-plane sets itself against what is judged, with 0.3.9 in it

Focus: Security and privacy. Report only findings in this focus.
Repo /home/jarek/src/paper-plane-judged, branch judged, base main 8fe8138 (merged in), head: the commit above 210ae63 (it adds
only these briefs). Diff: git diff origin/main..210ae63 -- README.md docs/submission.md docs/roadmap.md.
Read CLAUDE.md (G5 and S1 as they now stand) and docs/hackathon.md ("What is judged") first.

Work in that worktree at head; read it with git show and git diff. Never edit, commit, install, check out, switch,
reset, stash or clean it, and write nothing inside it. No whole suites, builds or npm run check. Do not start the
simulator or a dev server. Make no request to any outside service. Stop every process you started. This text goes
into the filed entry, which closes in under two hours: be quick, and report what you would hold the merge for
now, above all any sentence that says more than the app or the repository does.

Round 1 found four sentences that said too much (undo for "every message"; a meeting offered on reading; voice
doing all that touch does; a calendar offer without a reply). All four were narrowed. Since then two features were
reviewed, merged and shipped as 0.3.9 today: the Catch up page (#57) and replies drafted under the Chat summaries
switch (#56). So the text changed again:
- docs/submission.md, the description: the section "What is judged, and what answers it" (new in this branch) now
  names Catch up and the drafted replies and no longer says replies are never drafted; "How it works" has a point
  for each; "What is different" says what Chat summaries now do; "To be honest about" says both were built on the
  last day, how the drafter was tried, that a message can steer a draft and what is done about it, and that the
  video shows neither; the table says 0.3.9 is on beta.
- README "State": the beta is 0.3.9, and one point on what was built on the last day and how far it was tried.
- docs/roadmap.md row 17: beta 0.3.9.
Hold each sentence to the code (src/glasses/app.ts reply action and Catch up, src/summaries.ts suggest/replies/
echoes, src/replies.ts, src/phone/privacy.ts) and to the rules. The author's facts you cannot check: 0.3.9 was
uploaded and promoted to beta today; the drafter was tried on twelve messages against the real model.

Author's checks at 210ae63: npm run check, see the pull request.

Answer: approve or changes needed, then each finding as
F<k> [blocker|should|nit] file:line: what fails, and how to reproduce it. Rule: <proposed rule and check, or none>.
