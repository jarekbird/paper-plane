import { describe, expect, it } from 'vitest'
import { drafterContract } from '../drafter.contract.ts'
import { demoDrafter } from './drafts.ts'

drafterContract('the sample drafter', () => demoDrafter())

describe('the sample drafter', () => {
  it('answers a question with replies to a question, so the sample chats read like the real thing', async () => {
    const live = new AbortController().signal
    expect(await demoDrafter().draft('Can you confirm the time?', live)).toEqual(['Yes, that works', 'Not this time', 'Give me a minute'])
    expect(await demoDrafter().draft('Build is green.', live)).toEqual(['Sounds good', 'Thanks for telling me', 'Talk soon'])
  })
})
