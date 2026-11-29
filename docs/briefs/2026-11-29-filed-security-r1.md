# Security and privacy review, round 1: paper-plane says its entry is filed

Focus: Security and privacy. Report only findings in this focus.
Repo /home/jarek/src/paper-plane-filed, branch filed, base main 39d4205, head: the commit above 991d718 (it adds only
these briefs). Diff: git diff 39d4205..991d718.
Read CLAUDE.md and docs/hackathon.md first.

Work in that worktree at head; read it with git show and git diff. Never edit, commit, install, check out, switch,
reset, stash or clean it, and write nothing inside it. No whole suites, builds or npm run check. Do not start the
simulator or a dev server. Make no request to any outside service. Stop every process you started. Please report
everything in your focus that you would hold the merge for now.

Scope: the whole diff, docs only and small. The entry was filed on DoraHacks on 29 November, on Jarek's word given
by card ("Yes, file it exactly as sent"), with the description, links, tracks and feature requests that
docs/submission.md holds. The notes still called themselves a draft; they now say the entry is filed, where, in
which tracks, and that the description and the feature requests were filed. Row 17 of docs/roadmap.md says so too.
You cannot open DoraHacks and need not: the address and the tracks are the author's facts. Hold the text to this:
nothing still says "draft" or "to file" of something that is filed, and nothing claims a result (a prize, a
review outcome) that is not known.

Author's checks at 991d718: npm run check, see the pull request.

Answer: approve or changes needed, then each finding as
F<k> [blocker|should|nit] file:line: what fails, and how to reproduce it. Rule: <proposed rule and check, or none>.
