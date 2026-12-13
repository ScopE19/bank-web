import { apiFetch } from './client'
import type { PageResponse, StatementLineResponse, TransactionResponse } from './types'

export interface TransferRequest {
  fromAccountNumber: string
  toAccountNumber: string
  amount: number
}

const account = (accountNumber: string) => `/api/v1/accounts/${encodeURIComponent(accountNumber)}`

export const transactionsApi = {
  deposit: (accountNumber: string, amount: number) =>
    apiFetch<TransactionResponse>(`${account(accountNumber)}/deposits`, {
      method: 'POST',
      body: { amount },
    }),
  withdraw: (accountNumber: string, amount: number) =>
    apiFetch<TransactionResponse>(`${account(accountNumber)}/withdrawals`, {
      method: 'POST',
      body: { amount },
    }),
  transfer: (request: TransferRequest, idempotencyKey: string) =>
    apiFetch<TransactionResponse>('/api/v1/transfers', {
      method: 'POST',
      body: request,
      idempotencyKey,
    }),
  history: (accountNumber: string, page: number, size: number, signal?: AbortSignal) =>
    apiFetch<PageResponse<StatementLineResponse>>(
      `${account(accountNumber)}/transactions?page=${page}&size=${size}`,
      { signal },
    ),
}
