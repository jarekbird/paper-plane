import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

const page = readFileSync(new URL('../../index.html', import.meta.url), 'utf8')
const rule = (selector: string) => page.match(new RegExp(`\\n\\s*${selector} \\{([^}]*)\\}`))?.[1] ?? ''

describe('the phone page’s look', () => {
  it('paints its own background and text, light only (on the G2’s phone the page showed its controls and none of its text)', () => {
    for (const selector of [':root', 'body']) {
      expect([selector, rule(selector)]).toEqual([selector, expect.stringMatching(/background: #fff;[\s\S]*color: #111;/)])
    }
    expect(rule(':root')).toMatch(/color-scheme: light;/)
    expect(page).not.toMatch(/prefers-color-scheme|color-scheme: light dark/)
  })
})
