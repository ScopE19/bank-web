import type { FieldValues, Path, UseFormSetError } from 'react-hook-form'
import { ApiError } from '../api/client'

/** Returns true if the error carried field-level messages and they were applied. */
export function applyFieldErrors<T extends FieldValues>(
  error: unknown,
  setError: UseFormSetError<T>,
): boolean {
  if (!(error instanceof ApiError) || !error.problem?.errors) {
    return false
  }
  for (const [field, message] of Object.entries(error.problem.errors)) {
    setError(field as Path<T>, { type: 'server', message })
  }
  return true
}
