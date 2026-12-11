export const CURRENCY = 'USD'

const formatter = new Intl.NumberFormat('en-US', { style: 'currency', currency: CURRENCY })

/** Display only. */
export function formatMoney(amount: number): string {
  return formatter.format(amount)
}

export type AmountParseResult = { ok: true; value: number } | { ok: false; error: string }

// 0 or a number without leading zeros (max 12 integer digits), optional 1-2 decimals.
// 12 + 2 digits stays far below the 15-16 digits where JavaScript numbers lose precision.
const AMOUNT_PATTERN = /^(0|[1-9]\d{0,11})(\.\d{1,2})?$/

export function parseAmount(input: string): AmountParseResult {
  const text = input.trim()
  if (text === '') {
    return { ok: false, error: 'Enter an amount' }
  }
  if (!AMOUNT_PATTERN.test(text)) {
    return { ok: false, error: 'Use digits with at most 2 decimals, for example 25.50' }
  }
  const value = Number(text)
  if (value <= 0) {
    return { ok: false, error: 'Amount must be greater than zero' }
  }
  return { ok: true, value }
}
