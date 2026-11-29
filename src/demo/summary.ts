import { SUMMARY_CHARS, type Summarizer } from '../messenger.ts'

export function demoSummarizer(): Summarizer {
  return {
    summarize: async (about, more, signal) => {
      signal.throwIfAborted()
      const summary = `${about} ${more}`.replace(/\s+/g, ' ').trim().slice(-SUMMARY_CHARS).trim()
      if (!summary) throw new Error('No summary came back')
      return summary
    },
  }
}
