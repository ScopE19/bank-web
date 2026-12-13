import { describe, expect, it } from 'vitest'
import { ApiError, NetworkError } from '../api/client'
import { userMessage } from './errors'

describe('userMessage', () => {
  it('shows server messages for client errors', () => {
    expect(userMessage(new ApiError(422, null, 'Insufficient funds in account 1'))).toBe(
      'Insufficient funds in account 1',
    )
  })

  it('hides server details for 5xx errors', () => {
    expect(userMessage(new ApiError(500, null, 'NullPointerException at ...'))).toMatch(
      /something went wrong/i,
    )
  })

  it('has a friendly text for network failures and unknown errors', () => {
    expect(userMessage(new NetworkError())).toMatch(/cannot reach the server/i)
    expect(userMessage(new Error('boom'))).toMatch(/unexpected/i)
  })
})
