export const queryKeys = {
  accounts: ['accounts'] as const,
  account: (accountNumber: string) => ['accounts', accountNumber] as const,
  transactions: (accountNumber: string, page: number) =>
    ['accounts', accountNumber, 'transactions', page] as const,
}
