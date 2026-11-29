export interface Leaving {
  heading: string
  text: string
}

export interface Build {
  telegram: boolean
  voice: boolean
  calendar: boolean
}

export const SUMMARIES_OFFER =
  'Let an AI model help with the chats on your glasses. For that, an AI model reads the new messages of the chats on your glasses and keeps a short summary of each on this phone. Then you can ask for a chat by what it is about ("open the chat about the trip"), and the short answers of a chat start with replies drafted for its newest message. Off until you turn it on.'

const SUMMARIES_KEPT =
  'While Chat summaries is on, a summary of each chat on your glasses is kept here too. Turning it off deletes them all, and signing out deletes that account’s.'

export function whatLeaves(build: Build): Leaving[] {
  return [
    {
      heading: 'To Telegram',
      text: build.telegram
        ? `Your sign-in, the chats you open and what you send go straight from this phone to Telegram. No server of ours is in between${build.voice ? '. Of all that, our relay is passed only the names of your chats when you hold to talk, and nothing of what is in them unless you turn on Chat summaries' : ', and none ever sees them'}.`
        : 'Nothing. This build has no Telegram in it: the chats you see are samples.',
    },
    {
      heading: 'When you hold to talk',
      text: build.voice
        ? 'The sound of that hold goes to Paper Plane\'s relay. AI models at OpenRouter turn it into words, and the words into an action or a written-out message. With them go the names of the chats on your glasses, so that saying "Sam" or "go to the launch chat" opens it. No message goes with them, unless you turn on Chat summaries.'
        : 'Nothing. Voice is not set up in this build.',
    },
    {
      heading: 'Chat summaries',
      text: build.voice
        ? "Off until you turn it on. While it is on, the new messages of the chats on your glasses go to Paper Plane's relay, and an AI model at OpenRouter keeps a summary of each chat, of up to 1,000 characters. The summaries then go with the chats' names when you hold to talk, so that you can ask for a chat by what it is about. When you open a chat whose newest message is from someone else, that one message goes too, without the name of who wrote it, and a model drafts up to three short replies to it, which wait among the short answers for you to pick. The drafts are kept nowhere. No model sends a message: a reply goes only when you tap it."
        : 'Nothing. Chat summaries need voice, which is not set up in this build.',
    },
    {
      heading: 'To Google',
      text: build.calendar
        ? "Only if you connect Google Calendar. Then your next meeting is read from Google, and a meeting you confirm with a tap is added there with its time and the name of its chat, straight from this phone. The Google sign-in itself passes through Paper Plane's relay when you connect and when it is renewed."
        : 'Nothing. Google Calendar is not set up in this build.',
    },
    {
      heading: 'Kept on this phone',
      text: `${
        build.calendar
          ? 'Your Telegram sign-in, the chats you picked, your quick replies and, if you connect it, your Google sign-in. Signing out or disconnecting removes a sign-in.'
          : 'Your Telegram sign-in, the chats you picked and your quick replies. Signing out removes the sign-in.'
      }${build.voice ? ` ${SUMMARIES_KEPT}` : ''}`,
    },
    {
      heading: 'Kept by us',
      text: build.calendar
        ? 'Nothing but a Google sign-in on its way to this phone: the relay keeps it for five minutes at most and hands it over once. It keeps no log of what it is sent.'
        : 'Nothing. The relay stores nothing and keeps no log of what it is sent.',
    },
    {
      heading: 'Sent in your name',
      text: 'Only what you tapped. A message, a like, a save or a meeting happens after the glasses showed it and you tapped, never on the word of an AI model.',
    },
  ]
}
