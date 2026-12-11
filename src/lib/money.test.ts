import { describe, expect, it } from 'vitest'
import { formatMoney, parseAmount } from './money'

describe('formatMoney', () => {
  it('formats with currency symbol, grouping and two decimals', () => {
    expect(formatMoney(1234.5)).toBe('$1,234.50')
    expect(formatMoney(0)).toBe('$0.00')
  })
})

describe('parseAmount', () => {
  it('accepts positive amounts with up to two decimals', () => {
    expect(parseAmount('25')).toEqual({ ok: true, value: 25 })
    expect(parseAmount('25.5')).toEqual({ ok: true, value: 25.5 })
    expect(parseAmount(' 0.01 ')).toEqual({ ok: true, value: 0.01 })
  })

  it.each([
    ['', 'Enter an amount'],
    ['0', 'Amount must be greater than zero'],
    ['0.00', 'Amount must be greater than zero'],
  ])('rejects %j with a helpful message', (input, message) => {
    expect(parseAmount(input)).toEqual({ ok: false, error: message })
  })

  it.each(['-5', '1.001', '1,5', 'abc', '1e3', '007', '1234567890123'])(
    'rejects badly formatted input %j',
    (input) => {
      const result = parseAmount(input)
      expect(result.ok).toBe(false)
    },
  )
})
