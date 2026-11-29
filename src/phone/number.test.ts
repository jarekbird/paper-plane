import { describe, expect, it } from 'vitest'
import { dialOf, numberGiven, numberHint, regionOf, typedNumber } from './number.ts'

const typed = (text: string, region: Parameters<typeof typedNumber>[2] = null) => typedNumber(text, text.length, region).text

const keyed = (start: string, keys: string, region: Parameters<typeof typedNumber>[2] = null) => {
  const shown: string[] = []
  let now = { text: start, caret: start.length }
  for (const key of keys) {
    now = typedNumber(now.text.slice(0, now.caret) + key + now.text.slice(now.caret), now.caret + 1, region)
    shown.push(now.text)
  }
  return shown
}

describe('a phone number as it is typed', () => {
  it('is grouped the way its country writes it, whatever was typed between the digits', () => {
    expect(typed('+15550100199')).toBe('+1 555 010 0199')
    expect(typed('+1 (555) 010-0199')).toBe('+1 555 010 0199')
    expect(typed('+447700900123')).toBe('+44 7700 900123')
  })

  it('is grouped at every key, so the user sees the number Telegram will get while typing it', () => {
    expect(keyed('', '+15550100199')).toEqual([
      '+',
      '+1',
      '+1 5',
      '+1 55',
      '+1 555',
      '+1 555 0',
      '+1 555 01',
      '+1 555 010',
      '+1 555 010 0',
      '+1 555 010 01',
      '+1 555 010 019',
      '+1 555 010 0199',
    ])
  })

  it('starts from the country code of the phone’s region, so only the rest is typed', () => {
    expect(dialOf('US')).toBe('+1')
    expect(dialOf('GB')).toBe('+44')
    expect(dialOf(null)).toBe('')
    expect(keyed(dialOf('US'), '5550100199', 'US').at(-1)).toBe('+1 555 010 0199')
  })

  it('gets the region’s country code when it was filled in without one, as a phone fills in its own number', () => {
    expect(typed('(555) 010-0199', 'US')).toBe('+1 555 010 0199')
    expect(typed('07700 900123', 'GB')).toBe('+44 7700 900123')
    expect(keyed('', '5550100199', 'US').at(-1)).toBe('+1 555 010 0199')
  })

  it('is not given the country code twice when its digits already start with it', () => {
    expect(typed('1 555 010 0199', 'US')).toBe('+1 555 010 0199')
    expect(typed('447700900123', 'GB')).toBe('+44 7700 900123')
    expect(keyed('', '15550100199', 'US').at(-1)).toBe('+1 555 010 0199')
  })

  it('is read as starting with its country code when the phone names no region, as Telegram reads it', () => {
    expect(typed('15550100199')).toBe('+1 555 010 0199')
  })

  it('waits for the next digit when the first says nothing yet: a 0 before a British number, 00 before a country code', () => {
    expect(keyed('', '077', 'GB')).toEqual(['0', '+44 7', '+44 77'])
    expect(keyed('', '00447', 'GB')).toEqual(['0', '00', '004', '0044', '+44 7'])
  })

  it('replaces the country code in the box when a whole number is pasted after it, so the code is not there twice', () => {
    expect(typed('+1+1 555 010 0199', 'US')).toBe('+1 555 010 0199')
    expect(typed('+1+44 7700 900123', 'US')).toBe('+44 7700 900123')
    expect(typed('555+1 555 010 0199', 'US')).toBe('+1 555 010 0199')
  })

  it('starts over at a plus typed after the untouched country code, so a number typed whole comes out as one pasted whole', () => {
    expect(keyed(dialOf('US'), '+15550100199', 'US').slice(0, 3)).toEqual(['+', '+1', '+1 5'])
    expect(keyed(dialOf('US'), '+15550100199', 'US').at(-1)).toBe('+1 555 010 0199')
    expect(keyed(dialOf('US'), '+447700900123', 'US').at(-1)).toBe('+44 7700 900123')
  })

  it('loses letters, a plus hit by mistake and digits in another script, never a digit', () => {
    expect(typed('+1 call 555')).toBe('+1 555')
    expect(typed('+1 555+')).toBe('+1 555')
    expect(typed('+١٥٥٥')).toBe('+1 555')
    expect(typed('+155501001991234')).toBe('+1 55501001991234')
  })

  it('is empty again when everything is deleted, so the example shows', () => {
    expect(typedNumber('', 0, 'US')).toEqual({ text: '', caret: 0 })
    expect(typedNumber(' ', 1, 'US')).toEqual({ text: '', caret: 0 })
    expect(typedNumber('+', 1, 'US')).toEqual({ text: '+', caret: 1 })
  })
})

describe('the caret in a phone number', () => {
  it('stays after the digit it was after when a digit in the middle is deleted', () => {
    expect(typedNumber('+1 555 10 0199', 7, null)).toEqual({ text: '+1 555 100 199', caret: 6 })
  })

  it('steps over a deleted space, so the next backspace takes the digit before it', () => {
    expect(typedNumber('+1 555010', 6, null)).toEqual({ text: '+1 555 010', caret: 6 })
  })

  it('steps past a space deleted forwards, so the next forward delete takes the digit after it', () => {
    expect(typedNumber('+1 555010 0199', 6, null, true)).toEqual({ text: '+1 555 010 0199', caret: 7 })
    expect(typedNumber('+1 555 10 0199', 7, null, true)).toEqual({ text: '+1 555 100 199', caret: 7 })
    expect(typedNumber('+1 555 010 019', 14, null, true)).toEqual({ text: '+1 555 010 019', caret: 14 })
  })

  it('follows a digit typed in the middle', () => {
    expect(typedNumber('+1 5559 010', 8, null)).toEqual({ text: '+1 555 901 0', caret: 8 })
  })

  it('stays before the plus and just after it', () => {
    expect(typedNumber('+1 555', 0, null).caret).toBe(0)
    expect(typedNumber('+1 555', 1, null).caret).toBe(1)
  })

  it('counts from the plus of a number pasted after the country code', () => {
    expect(typedNumber('+1+1 555 010 0199', 17, 'US')).toEqual({ text: '+1 555 010 0199', caret: 15 })
    expect(typedNumber('+1+1 555 010 0199', 2, 'US')).toEqual({ text: '+1 555 010 0199', caret: 0 })
  })

  it('goes to the end when the country code was added in front', () => {
    expect(typedNumber('5', 1, 'US')).toEqual({ text: '+1 5', caret: 4 })
  })
})

describe('the region of the phone', () => {
  it('is the first one its languages name', () => {
    expect(regionOf(['en-US', 'en'])).toBe('US')
    expect(regionOf(['en', 'en-GB'])).toBe('GB')
    expect(regionOf(['zh-Hans-CN'])).toBe('CN')
  })

  it('is unknown when no language names a country, so no country code is guessed', () => {
    expect(regionOf(['en'])).toBeNull()
    expect(regionOf(['es-419'])).toBeNull()
    expect(regionOf(['not a language'])).toBeNull()
    expect(regionOf([])).toBeNull()
  })
})

describe('the number given to Telegram', () => {
  it('is the number as shown', () => {
    expect(numberGiven('+1 555 010 0199', 'US')).toBe('+1 555 010 0199')
  })

  it('is nothing when only the country code the page put there is in the box, so Telegram is not asked', () => {
    expect(numberGiven('+1', 'US')).toBe('')
    expect(numberGiven('+1 ', 'US')).toBe('')
    expect(numberGiven('+44', 'US')).toBe('+44')
  })
})

describe('what the page asks for', () => {
  it('is the number after the country code already in the box, and says the code can be changed', () => {
    expect(numberHint('US')).toBe('type your number after the +1, or change the +1 if your country code is another.')
    expect(numberHint('GB')).toBe('type your number after the +44, or change the +44 if your country code is another.')
  })

  it('is the number with its country code when the box starts empty', () => {
    expect(numberHint(null)).toBe('type your number with its country code, like +1.')
  })
})
