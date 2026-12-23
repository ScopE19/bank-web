import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { transactionsApi, type TransferRequest } from '../../api/transactions'
import { queryKeys } from '../../api/queryKeys'

export const HISTORY_PAGE_SIZE = 10

interface TransferInput {
  request: TransferRequest
  idempotencyKey: string
}

export function useTransfer() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ request, idempotencyKey }: TransferInput) =>
      transactionsApi.transfer(request, idempotencyKey),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.accounts }),
  })
}

export function useTransactions(accountNumber: string, page: number) {
  return useQuery({
    queryKey: queryKeys.transactions(accountNumber, page),
    queryFn: ({ signal }) =>
      transactionsApi.history(accountNumber, page, HISTORY_PAGE_SIZE, signal),
    placeholderData: keepPreviousData,
  })
}

export function useDeposit(accountNumber: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (amount: number) => transactionsApi.deposit(accountNumber, amount),
    // Returning the promise makes mutateAsync wait until the data is fresh.
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.accounts }),
  })
}

export function useWithdraw(accountNumber: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (amount: number) => transactionsApi.withdraw(accountNumber, amount),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.accounts }),
  })

  
}
