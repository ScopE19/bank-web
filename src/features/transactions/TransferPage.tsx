import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link } from 'react-router'
import { NetworkError } from '../../api/client'
import type { AccountResponse, TransactionResponse } from '../../api/types'
import { ErrorNotice } from '../../components/ErrorNotice'
import { Loading } from '../../components/Loading'
import { TextField } from '../../components/TextField'
import { userMessage } from '../../lib/errors'
import { newIdempotencyKey } from '../../lib/idempotency'
import { formatMoney, parseAmount } from '../../lib/money'
import { useAccounts } from '../accounts/hooks'
import { useTransfer } from './hooks'

interface TransferValues {
  fromAccountNumber: string
  toAccountNumber: string
  amount: string
}

export function TransferPage() {
  const accounts = useAccounts()

  if (accounts.isPending) {
    return <Loading label="Loading accounts…" />
  }
  if (accounts.isError) {
    return <ErrorNotice error={accounts.error} onRetry={() => accounts.refetch()} />
  }
  if (accounts.data.length === 0) {
    return (
      <>
        <h1>Transfer</h1>
        <p className="muted">
          You need an account first. <Link to="/accounts">Open one</Link>.
        </p>
      </>
    )
  }
  // The form mounts only when its data exists, so default values are known.
  return <TransferForm accounts={accounts.data} />
}

function TransferForm({ accounts }: { accounts: AccountResponse[] }) {
  const transfer = useTransfer()
  const [idempotencyKey, setIdempotencyKey] = useState(newIdempotencyKey)
  const [receipt, setReceipt] = useState<TransactionResponse | null>(null)
  const [formError, setFormError] = useState<string | null>(null)
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<TransferValues>({
    defaultValues: { fromAccountNumber: accounts[0].accountNumber, toAccountNumber: '', amount: '' },
  })

  async function onSubmit(values: TransferValues) {
    const amount = parseAmount(values.amount)
    if (!amount.ok) return
    setFormError(null)
    setReceipt(null)
    try {
      const result = await transfer.mutateAsync({
        request: {
          fromAccountNumber: values.fromAccountNumber,
          toAccountNumber: values.toAccountNumber,
          amount: amount.value,
        },
        idempotencyKey,
      })
      setReceipt(result)
      setIdempotencyKey(newIdempotencyKey()) // intent fulfilled: the next transfer is a new intent
      reset({ fromAccountNumber: values.fromAccountNumber, toAccountNumber: '', amount: '' })
    } catch (error) {
      // Keep the SAME key: pressing Send again is a retry of the same intent.
      setFormError(
        error instanceof NetworkError
          ? 'We could not confirm whether the transfer went through. Check your account history before sending again. Retrying is safe: the same request cannot be applied twice.'
          : userMessage(error),
      )
    }
  }

  return (
    <>
      <h1>Transfer</h1>
      {receipt && (
        <p role="status" className="alert success">
          Transfer completed. Reference: {receipt.id}
        </p>
      )}
      {formError && (
        <p role="alert" className="alert error">
          {formError}
        </p>
      )}
      <form className="card" onSubmit={handleSubmit(onSubmit)} noValidate>
        <div className="field">
          <label htmlFor="from-account">From account</label>
          <select id="from-account" {...register('fromAccountNumber')}>
            {accounts.map((account) => (
              <option key={account.accountNumber} value={account.accountNumber}>
                {account.accountNumber} ({formatMoney(account.balance)})
              </option>
            ))}
          </select>
        </div>
        <TextField
          label="To account number"
          inputMode="numeric"
          autoComplete="off"
          maxLength={12}
          error={errors.toAccountNumber?.message}
          {...register('toAccountNumber', {
            required: 'Enter the 12-digit account number',
            pattern: { value: /^\d{12}$/, message: 'Account numbers have exactly 12 digits' },
            validate: (value, formValues) =>
              value !== formValues.fromAccountNumber || 'Choose a different destination account',
          })}
        />
        <TextField
          label="Amount"
          inputMode="decimal"
          autoComplete="off"
          error={errors.amount?.message}
          {...register('amount', {
            validate: (value) => {
              const result = parseAmount(value)
              return result.ok || result.error
            },
          })}
        />
        <button type="submit" className="primary" disabled={isSubmitting}>
          {isSubmitting ? 'Sending…' : 'Send money'}
        </button>
      </form>
    </>
  )
}