import { describe, expect, it } from 'vitest'
import { DRAFT_CHARS, MOST_DRAFTS, type Drafter } from './messenger.ts'

export function drafterContract(name: string, make: () => Drafter): void {
  describe(`A6: ${name} keeps the reply drafter contract`, () => {
    it('gives back a few different short replies, each one line to pick as it is', async () => {
      const drafts = await make().draft('Lunch at the lake on Friday?', new AbortController().signal)
      expect(drafts.length).toBeGreaterThan(0)
      expect(drafts.length).toBeLessThanOrEqual(MOST_DRAFTS)
      expect(new Set(drafts.map(draft => draft.toLowerCase())).size).toBe(drafts.length)
      for (const draft of drafts) {
        expect(draft).not.toBe('')
        expect(draft).not.toMatch(/\n/)
        expect(draft.length).toBeLessThanOrEqual(DRAFT_CHARS)
        expect(draft).toBe(draft.trim())
      }
    })

    it('drafts nothing for a call that was called off', async () => {
      const left = new AbortController()
      left.abort()
      await expect(make().draft('Lunch?', left.signal)).rejects.toThrow()
    })
  })
}
