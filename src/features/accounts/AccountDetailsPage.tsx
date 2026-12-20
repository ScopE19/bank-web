import { useState } from 'react'
import { Link, useParams } from 'react-router'
import { AmountForm } from '../../components/AmountForm'
import { ErrorNotice } from '../../components/ErrorNotice'
import { Loading } from '../../components/Loading'
import { formatDateTime } from '../../lib/date'
import { formatMoney } from '../../lib/money'
import type { TransactionType } from '../../api/types'
import { useDeposit, useTransactions, useWithdraw } from '../transactions/hooks'
import { useAccount } from './hooks'

const TYPE_LABELS: Record<TransactionType, string> = {
  DEPOSIT: 'Deposit',
  WITHDRAWAL: 'Withdrawal',
  TRANSFER: 'Transfer',
}

export function AccountDetailsPage() {
  const { accountNumber = '' } = useParams()
  const [page, setPage] = useState(0)
  const account = useAccount(accountNumber)
  const history = useTransactions(accountNumber, page)
  const deposit = useDeposit(accountNumber)
  const withdraw = useWithdraw(accountNumber)

  if (account.isPending) {
    return <Loading label="Loading account…" />
  }
  if (account.isError) {
    return <ErrorNotice error={account.error} onRetry={() => account.refetch()} />
  }

  return (
    <>
      <p>
        <Link to="/accounts">← All accounts</Link>
      </p>

      <section className="card" aria-label="Balance">
        <p className="muted">Account {account.data.accountNumber}</p>
        <p className="balance">{formatMoney(account.data.balance)}</p>
      </section>

      <div className="grid-2">
        <AmountForm
          title="Deposit"
          submitLabel="Deposit"
          onSubmit={(amount) => deposit.mutateAsync(amount)}
        />
        <AmountForm
          title="Withdraw"
          submitLabel="Withdraw"
          onSubmit={(amount) => withdraw.mutateAsync(amount)}
        />
      </div>

      <section aria-label="History">
        <h2>History</h2>
        {history.isPending && <Loading label="Loading history…" />}
        {history.isError && <ErrorNotice error={history.error} onRetry={() => history.refetch()} />}
        {history.data && history.data.items.length === 0 && (
          <p className="muted">No transactions yet.</p>
        )}
        {history.data && history.data.items.length > 0 && (
          <>
            <table>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Type</th>
                  <th>Direction</th>
                  <th className="amount">Amount</th>
                </tr>
              </thead>
              <tbody>
                {history.data.items.map(({ transaction, direction }) => (
                  <tr key={transaction.id}>
                    <td>{formatDateTime(transaction.createdAt)}</td>
                    <td>{TYPE_LABELS[transaction.type]}</td>
                    <td>{direction}</td>
                    <td className="amount">
                      {`${direction === 'IN' ? '+' : '−'}${formatMoney(transaction.amount)}`}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="row">
              <button type="button" onClick={() => setPage((p) => p - 1)} disabled={page === 0}>
                Previous
              </button>
              <span className="muted">
                Page {history.data.page + 1} of {history.data.totalPages}
              </span>
              <button
                type="button"
                onClick={() => setPage((p) => p + 1)}
                disabled={page + 1 >= history.data.totalPages}
              >
                Next
              </button>
            </div>
          </>
        )}
      </section>
    </>
  )
}
