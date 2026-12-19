import { Link } from 'react-router'
import { ErrorNotice } from '../../components/ErrorNotice'
import { Loading } from '../../components/Loading'
import { formatDateTime } from '../../lib/date'
import { formatMoney } from '../../lib/money'
import { useAccounts, useOpenAccount } from './hooks'

export function AccountsPage() {
  const accounts = useAccounts()
  const openAccount = useOpenAccount()

  if (accounts.isPending) {
    return <Loading label="Loading accounts…" />
  }
  if (accounts.isError) {
    return <ErrorNotice error={accounts.error} onRetry={() => accounts.refetch()} />
  }

  return (
    <>
      <div className="row">
        <h1>Your accounts</h1>
        <button
          type="button"
          className="primary"
          onClick={() => openAccount.mutate()}
          disabled={openAccount.isPending}
        >
          {openAccount.isPending ? 'Opening…' : 'Open new account'}
        </button>
      </div>

      {openAccount.isError && <ErrorNotice error={openAccount.error} />}

      {accounts.data.length === 0 ? (
        <p className="muted">You have no accounts yet. Open your first one.</p>
      ) : (
        <ul className="list">
          {accounts.data.map((account) => (
            <li key={account.accountNumber} className="card row">
              <div>
                <Link to={`/accounts/${account.accountNumber}`}>
                  Account {account.accountNumber}
                </Link>
                <div className="muted">Opened {formatDateTime(account.createdAt)}</div>
              </div>
              <span className="balance-small">{formatMoney(account.balance)}</span>
            </li>
          ))}
        </ul>
      )}
    </>
  )
}
