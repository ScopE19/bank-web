import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { accountsApi } from '../../api/accounts'
import { queryKeys } from '../../api/queryKeys'

export function useAccounts() {
  return useQuery({
    queryKey: queryKeys.accounts,
    queryFn: ({ signal }) => accountsApi.list(signal), // signal cancels the request if the page is left
  })
}

export function useAccount(accountNumber: string) {
  return useQuery({
    queryKey: queryKeys.account(accountNumber),
    queryFn: ({ signal }) => accountsApi.get(accountNumber, signal),
  })
}

export function useOpenAccount() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: () => accountsApi.open(),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.accounts }),
  })
}
