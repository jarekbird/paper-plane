import { describe, expect, it } from 'vitest'
import { summarizerContract } from '../summary.contract.ts'
import { demoSummarizer } from './summary.ts'

summarizerContract('the sample summariser', demoSummarizer)

describe('the sample summariser, a stand-in with no model', () => {
  it('keeps what was said, newest last, so the sample account can be asked for a chat by a word in it', async () => {
    const summarize = (about: string, more: string) => demoSummarizer().summarize(about, more, new AbortController().signal)
    expect(await summarize('Anna: Lunch at the lake?', 'Me: Yes\nAnna: Bring the kayak')).toBe(
      'Anna: Lunch at the lake? Me: Yes Anna: Bring the kayak',
    )
  })
})
