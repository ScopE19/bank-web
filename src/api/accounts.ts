import { apiFetch } from './client'
import type { AccountResponse } from './types'

export const accountsApi = {
  list: (signal?: AbortSignal) => apiFetch<AccountResponse[]>('/api/v1/accounts', { signal }),
  get: (accountNumber: string, signal?: AbortSignal) =>
    apiFetch<AccountResponse>(`/api/v1/accounts/${encodeURIComponent(accountNumber)}`, { signal }),
  open: () => apiFetch<AccountResponse>('/api/v1/accounts', { method: 'POST' }),
}
