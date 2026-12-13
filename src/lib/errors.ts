import { ApiError, NetworkError } from '../api/client'

/** Safe, human-readable text for any error. Never show raw exceptions to users. */
export function userMessage(error: unknown): string {
  if (error instanceof NetworkError) {
    return 'Cannot reach the server. Check your connection and try again.'
  }
  if (error instanceof ApiError) {
    if (error.status >= 500) {
      return 'Something went wrong on our side. Please try again.'
    }
    return error.message // 4xx details written by our backend for users
  }
  return 'Something unexpected happened. Please try again.'
}
