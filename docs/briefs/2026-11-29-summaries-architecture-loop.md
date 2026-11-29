# Chat summaries: where the review stands after round 5

Skill review-loop: after round 5 the author steps back before asking Jarek for more rounds. Head 7c50987, 847 tests.

## The rounds

| Round | Architecture | Security and privacy | Glasses UX |
| --- | --- | --- | --- |
| 1 | 3 shoulds | 1 blocker, 2 shoulds | 2 shoulds |
| 2 | 2 shoulds | 2 shoulds | 1 should |
| 3 | approved | 1 should | approved |
| 4 | 1 should | 1 should (the same) | approved |
| 5 | 2 shoulds | approved | approved |

Every finding was real, was taken, and has a case that failed before its fix. No finding was argued twice.

## What the findings were about

- Round 1 was about the feature: a chat taken off the glasses was still summarised (the blocker), a waiting topic
  question could open a chat under the user, a message of the same second was skipped, a failed chat was not tried
  again, and one sentence of the privacy text was no longer true.
- From round 2 on, every finding but one is about one thing: the summaries' one entry on the phone, kept in two
  places, when a place fails or is slow. In order: a write landing after a deletion; "off" told only after the
  deletion; a store that cannot be read; one copy that cannot be read; a copy that fails on a second read; a
  deletion that failed in one copy and is forgotten at the next launch; turning on over a deletion still going on.

## Is it likely to end

The findings get narrower, not wider: the last four need a storage place of the phone to fail, the last but one
needs two failures in a row. But each fix so far has left a still narrower case of the same kind, so one more of
that kind in round 6 would not surprise. What does not move any more: what leaves the phone and when (Security
approved in round 5 after reading the whole of both files), and the glasses and the phone page (Glasses UX approved
in rounds 3, 4 and 5).

What the remaining kind of finding risks, if one is left: on a phone whose storage fails at the wrong moment, a
summary of some chats stays in one of the two places longer than it should, on that phone only. Nothing more is
sent anywhere by it.

## What a sixth round would read

One commit, 7c50987, on `src/store.ts` and `src/summaries.ts`: a copy that still holds summaries though the newest
copy says deleted makes the entry unreadable, so the next launch deletes again and says so if it cannot; and
turning on waits for a deletion on its way and is refused when it fails. The briefs for it are written
(`2026-11-29-summaries-*-r6.md`) and no reviewer is started until Jarek says so.
