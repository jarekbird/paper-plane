import { AsYouType, getCountryCallingCode, isSupportedCountry, parseDigits, type CountryCode } from 'libphonenumber-js/min'

export type Region = CountryCode | null

export interface Typed {
  text: string
  caret: number
}

const regionIn = (language: string): string | undefined => {
  try {
    return new Intl.Locale(language).region
  } catch {
    return undefined
  }
}

export const regionOf = (languages: readonly string[]): Region => {
  for (const language of languages) {
    const region = regionIn(language)
    if (region && isSupportedCountry(region)) return region
  }
  return null
}

export const dialOf = (region: Region): string => (region ? `+${getCountryCallingCode(region)}` : '')

export const numberGiven = (text: string, region: Region): string => (text.trim() === dialOf(region) ? '' : text)

export const numberHint = (region: Region): string => {
  const dial = dialOf(region)
  if (!dial) return 'type your number with its country code, like +1.'
  return `type your number after the ${dial}, or change the ${dial} if your country code is another.`
}

const whole = (digits: string, region: Region): string | null => {
  if (!region || `+${digits}`.startsWith(dialOf(region))) return `+${digits}`
  const local = new AsYouType(region)
  local.input(digits)
  const number = local.getNumberValue()
  return number && number.length > dialOf(region).length && !number.startsWith('+0') ? number : null
}

const grouped = (number: string, before: number, pastPlus: boolean, forward: boolean): Typed => {
  const text = new AsYouType().input(number)
  let caret = pastPlus ? 1 : 0
  for (let seen = 0; seen < before && caret < text.length; caret++) if (text[caret] !== ' ' && text[caret] !== '+') seen++
  while (forward && text[caret] === ' ') caret++
  return { text, caret }
}

export const typedNumber = (all: string, at: number, region: Region, forward = false): Typed => {
  const last = all.lastIndexOf('+')
  const untouched = region !== null && all.slice(0, last).trim() === dialOf(region)
  const from = last > 0 && (untouched || parseDigits(all.slice(last)) !== '') ? last : 0
  const text = all.slice(from)
  const caret = Math.max(at - from, 0)
  const digits = parseDigits(text)
  const before = parseDigits(text.slice(0, caret)).length
  if (text.startsWith('+')) return grouped(`+${digits}`, before, caret > 0, forward)
  if (digits === '') return { text: '', caret: 0 }
  const number = whole(digits, region)
  if (number === null) return { text: digits, caret: before }
  return grouped(number, number === `+${digits}` ? before : number.length, false, forward)
}
