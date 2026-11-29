# Going straight to a chat, tried on the real navigator

28 November 2026. The app's own code on the sample account, on Earshot's stand-in glasses, with the deployed relay
and the real navigator (`typesafe/jev-1.14`). Each line is one hold. Speech-to-text is not part of this run: the
words are given as heard. No real chat was used. The summaries are the ones of `docs/proof/chat-summaries/live.md`.

What changed: the navigator's one question now holds an option for each chat on the glasses, with its name and,
with Chat summaries on, its summary, as a thread has in t3-g2. Before, it never saw a chat's name: on the list,
"Sam", "Anna" and "the chat about lunch" did nothing.

- **41 of 44** holds did what was meant.
- **Every request for a chat by its name opened it**, from the list and from inside another chat, in one question
  or in none (a name said on the list, or after "open", is matched on the phone).
- **No reply was taken for a request to go somewhere**: all 13 dictated replies stayed replies, also the ones that
  mention another chat or sound like another chat's summary. In an earlier run of this same day, before the higher
  bar for it, three of them left the chat ("I talked to Sam about the launch" 0.62, "can you ask Sam" 0.77, "I will
  ask the launch crew" 0.60), while requests scored 0.97 or more: hence 0.9 in a chat, unless the words are nothing
  but the chat's name.
- **By what a chat is about**, with summaries on: 7 of 8. In the one question a summary counts for less than in a
  question of its own (5 of 14 in a first run), so when the one question leaves the navigator unsure the same hold
  asks once more with only the summarised chats.
- The 46 commands and replies of `live.md` were run again on the new question: 44 did the same as before; "open the
  first chat" now opens it; and "back to the list" in a chat first opened the list of chats to choose from, which
  the wording of that option now prevents.

| On | Summaries | Said | What happened | Chance of the first answer | |
| --- | --- | --- | --- | --- | --- |
| the list of chats | off | Sam | opens Sam | none | ok |
| the list of chats | off | Anna | opens Anna | none | ok |
| the list of chats | off | what did Anna say | opens Anna | none | ok |
| the list of chats | off | go to Sam | opens Sam | none | ok |
| the list of chats | off | show me launch crew | opens Launch crew | none | ok |
| the list of chats | off | glasses news | opens Glasses news | none | ok |
| the list of chats | off | anything from Sam | opens Sam | none | ok |
| the list of chats | off | take me to the glasses news channel | opens Glasses news | none | ok |
| the list of chats | off | the one with my colleagues | asks "Which one?" | 0.24 | **miss** |
| the list of chats | off | hello there | asks "Which one?" | 0.69 | **miss** |
| the list of chats | off | mark all read | asks for a tap to confirm | 0.96 | ok |
| the list of chats | off | message Sam the demo moved to four | a reply to check | none | ok |
| the list of chats | off | open chat | the list "Which chat?" | none | ok |
| the list of chats | on | open the chat about lunch | opens Anna | 0.86 | ok |
| the list of chats | on | where we talked about shipping after the review | opens Launch crew | 1.00 | ok |
| the list of chats | on | who thanked me for yesterday | opens Sam | 0.99 | ok |
| the list of chats | on | the demo time for Thursday | opens Launch crew | 1.00 | ok |
| the list of chats | on | open the chat about the build being green | opens Launch crew | 0.73 | ok |
| the list of chats | on | the one about the start of build week | opens Glasses news | 0.85 | ok |
| the list of chats | on | open the chat about my dentist | stays on the list | 0.75 | ok |
| the list of chats | on | open the one about the kayak trip | asks "Which one?" | 0.99 | **miss** |
| a chat (Anna) | off | go to Sam | opens Sam | 1.00 | ok |
| a chat (Anna) | off | switch to launch crew | opens Launch crew | 1.00 | ok |
| a chat (Anna) | off | Sam | opens Sam | 0.98 | ok |
| a chat (Anna) | off | glasses news | opens Glasses news | 0.84 | ok |
| a chat (Anna) | off | open launch crew | opens Launch crew | none | ok |
| a chat (Anna) | off | back to the list | the list of chats | 0.85 | ok |
| a chat (Anna) | off | go to another chat | the list "Which chat?" | 0.92 | ok |
| a chat (Anna) | on | open the chat about the build being green | opens Launch crew | 0.87 | ok |
| a chat (Anna) | off | See you at 12:30 | a reply to check | 0.58 | ok |
| a chat (Anna) | off | Sam must not see this | a reply to check | 0.74 | ok |
| a chat (Anna) | off | I talked to Sam about the launch | a reply to check | 0.48 | ok |
| a chat (Anna) | off | can you ask Sam | a reply to check | 0.76 | ok |
| a chat (Anna) | on | I will ask the launch crew | a reply to check | 0.73 | ok |
| a chat (Anna) | off | is the launch crew meeting still on | a reply to check | 0.32 | ok |
| a chat (Anna) | off | did you see the glasses news | a reply to check | 0.66 | ok |
| a chat (Anna) | off | the launch is on Thursday | a reply to check | 0.72 | ok |
| a chat (Anna) | on | thanks for yesterday | a reply to check | 0.60 | ok |
| a chat (Sam) | on | lunch at the usual place? | a reply to check | 0.61 | ok |
| a chat (Sam) | off | Anna says hi | a reply to check | 0.39 | ok |
| a chat (Anna) | on | open the window please | a reply to check | 0.96 | ok |
| a chat (Anna) | off | tell Sam I said hi | a reply to check | none | ok |
| a chat (Anna) | off | like that | asks for a tap to confirm | 0.82 | ok |
| a chat (Anna) | off | yes | a reply to check | 0.93 | ok |

The three misses:

- "the one with my colleagues": nothing says who the colleagues are; with summaries off the navigator has only
  names. It asked "Which one?".
- "hello there" on the list: the navigator was 0.69 sure that this is no command, a hair under its bar, and the
  glasses asked "Which one?" instead of doing nothing.
- "open the one about the kayak trip", which no chat is about: the second question said so (0.99), and the glasses
  then asked "Which one?" from the first answer instead of saying there is no match.

About 190 calls of the navigator in all, counting the runs that led here.

## Not tried

The user's own chats, more than four chats in the question, other languages, and speech.
