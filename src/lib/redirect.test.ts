import { describe, expect, it } from 'vitest'
import { redirectPathFrom } from './redirect'

describe('redirectPathFrom', () => {
  it('returns the remembered same-site path', () => {
    expect(redirectPathFrom({ from: { pathname: '/transfer' } })).toBe('/transfer')
  })

  it.each([
    undefined,
    null,
    {},
    { from: { pathname: 'https://evil.example' } },
    { from: { pathname: '//evil.example' } },
    { from: { pathname: 42 } },
  ])('falls back to the default for unsafe or missing value %j', (state) => {
    expect(redirectPathFrom(state)).toBe('/accounts')
  })
})
