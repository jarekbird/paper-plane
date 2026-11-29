# Privacy

Paper Plane is a Telegram client that runs in the Even Realities app on your phone and draws on your G2 glasses.
The phone page of the app says the same as this page, under "What leaves this phone"; a test keeps the two word for
word alike.

## To Telegram

Your sign-in, the chats you open and what you send go straight from this phone to Telegram. No server of ours is in
between. Of all that, our relay is passed only the names of your chats when you hold to talk, and nothing of what
is in them unless you turn on Chat summaries.

You sign in with your own number, the code Telegram sends you, and your password if the account has one. They are
typed on the phone and go to Telegram only.

## When you hold to talk

The sound of that hold goes to Paper Plane's relay. AI models at OpenRouter turn it into words, and the words into
an action or a written-out message. With them go the names of the chats on your glasses, so that saying "Sam" or
"go to the launch chat" opens it. No message goes with them, unless you turn on Chat summaries.

- The relay is a small Cloudflare Worker (`worker/` in this repository). It adds the key that pays for the models
  and passes the request on to [OpenRouter](https://openrouter.ai), which runs them: speech-to-text
  (`openai/whisper-large-v3-turbo`), the navigator that picks an action (`typesafe/jev-1.14`) and the writer behind
  "tell her yes and ask where" (`mistralai/mistral-nemo`). What those providers keep is in their own terms.
- With the words, the navigator is sent the names of the app's own actions ("Go back", "Send"), of the screen
  ("One chat") and of the chats on your glasses, so that one question opens the chat you mean. A chat with a person
  bears that person's name. A chat named after "open" or "message" is matched on the phone, and no model is asked.
- What does not go: a message, the name of anyone who wrote in a chat, how many messages are unread, and anything
  of a chat that is not on your glasses.
- No model reads your messages unless you turn on Chat summaries, below.

## Chat summaries

Off until you turn it on. While it is on, the new messages of the chats on your glasses go to Paper Plane's relay,
and an AI model at OpenRouter keeps a summary of each chat, of up to 1,000 characters. The summaries then go with
the chats' names when you hold to talk, so that you can ask for a chat by what it is about. When you open a chat
whose newest message is from someone else, that one message goes too, without the name of who wrote it, and a
model drafts up to three short replies to it, which wait among the short answers for you to pick. The drafts are
kept nowhere. No model sends a message: a reply goes only when you tap it.

- You turn it on and off on the phone page, under "Chat summaries". It is there so that you can ask for a chat by
  what it is about: "open the chat about the trip".
- What is drafted: only the text of the newest message of the chat you opened, cut to 400 characters, and only
  when someone else wrote it. The drafter is `mistralai/mistral-nemo`, reached through the relay, which keeps
  nothing. A draft is shown only if it fits one row of the glasses and every character of it can be drawn there, is never given to the navigator, and is gone
  when the app closes or drafts are made for another message. A message that Telegram is set to delete by itself
  is never drafted for.
- A draft is a model's guess at an answer to words that someone else wrote, and those words can try to steer it.
  So drafts come after the fixed answers, a draft of three words or more that only repeats words of the message is dropped, and nothing is sent until you tap the exact text. Read a draft before you tap it.
- What is summarised: the newest message of each chat on your glasses as it arrives, and the messages of a chat
  when you open it, with the names of who wrote them. The summariser is `mistralai/mistral-nemo`; the model that
  picks the chat is the navigator. Both are reached through the relay, which keeps nothing.
- A message that Telegram is set to delete by itself is never summarised. A summary is not rewritten when a
  message is later edited or deleted by hand: turn Chat summaries off and on again to start afresh.
- A chat that is no longer on your glasses loses its summary.
- Telegram's API terms restrict the use of Telegram data with AI. Whether to turn this on for your own chats is
  your choice; the people you chat with are not asked.

## To Google

Only if you connect Google Calendar. Then your next meeting is read from Google, and a meeting you confirm with a
tap is added there with its time and the name of its chat, straight from this phone. The Google sign-in itself
passes through Paper Plane's relay when you connect and when it is renewed.

- Connecting is done in a browser, at Google. The app asks for one thing: to see and change the events of your
  calendars. It reads the next meeting that has a time, and adds only what you confirm.
- Google gives a sign-in only to a server that holds the app's secret, so the relay takes it from Google and shows
  you a six-digit code. Typed into the app within five minutes, the code lets this phone pick the sign-in up, once.
  After that the relay has it no more. About once an hour the phone asks the relay to renew it; the relay passes
  that on to Google and keeps nothing.
- No meeting and no calendar entry goes through the relay or to an AI model.

## Kept on this phone

Your Telegram sign-in, the chats you picked, your quick replies and, if you connect it, your Google sign-in.
Signing out or disconnecting removes a sign-in. While Chat summaries is on, a summary of each chat on your glasses
is kept here too. Turning it off deletes them all, and signing out deletes that account’s.

They are kept in the Even Realities app's storage for this app, and in the web view's own storage as a second copy.
Summaries count as deleted only when both copies are gone: if one cannot be deleted, the phone page says so, and
summaries stay off until a try that works.

## Kept by us

Nothing but a Google sign-in on its way to this phone: the relay keeps it for five minutes at most and hands it
over once. It keeps no log of what it is sent.

There are no accounts with us, no analytics and no advertising. The app connects to three places only, all listed
in `app.json`: Telegram, the relay, and Google once you connect your calendar.

## Sent in your name

Only what you tapped. A message, a like, a save or a meeting happens after the glasses showed it and you tapped,
never on the word of an AI model.

## Questions

Open an issue at <https://github.com/jarekbird/paper-plane/issues>.
