import { describe, expect, it } from 'vitest'
import { SUMMARY_CHARS, type Summarizer } from './messenger.ts'

export function summarizerContract(name: string, make: () => Summarizer): void {
  describe(`A6: ${name} keeps the summariser contract`, () => {
    it('gives back one paragraph about the chat, no longer than a summary may be', async () => {
      const summary = await make().summarize('', 'Anna: Lunch at the lake on Friday?\nMe: Yes, 12:30', new AbortController().signal)
      expect(summary).not.toBe('')
      expect(summary).not.toMatch(/\n/)
      expect(summary.length).toBeLessThanOrEqual(SUMMARY_CHARS)
      expect(summary).toBe(summary.trim())
    })

    it('summarises nothing for a call that was called off', async () => {
      const left = new AbortController()
      left.abort()
      await expect(make().summarize('', 'Anna: Lunch?', left.signal)).rejects.toThrow()
    })
  })
}
