import type { Drafter } from '../messenger.ts'

const ASKS = /\?\s*$/

export function demoDrafter(): Drafter {
  return {
    draft: async (message, signal) => {
      signal.throwIfAborted()
      if (!message.trim()) throw new Error('No reply came back')
      return ASKS.test(message)
        ? ['Yes, that works', 'Not this time', 'Give me a minute']
        : ['Sounds good', 'Thanks for telling me', 'Talk soon']
    },
  }
}
