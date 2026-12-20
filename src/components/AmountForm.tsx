import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { parseAmount } from '../lib/money'
import { userMessage } from '../lib/errors'
import { TextField } from './TextField'

interface AmountFormProps {
  title: string
  submitLabel: string
  onSubmit: (amount: number) => Promise<unknown>
}

interface AmountValues {
  amount: string
}

export function AmountForm({ title, submitLabel, onSubmit }: AmountFormProps) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<AmountValues>()
  const [formError, setFormError] = useState<string | null>(null)

  async function submit(values: AmountValues) {
    const parsed = parseAmount(values.amount)
    if (!parsed.ok) return // already reported by the field rule below
    setFormError(null)
    try {
      await onSubmit(parsed.value)
      reset()
    } catch (error) {
      setFormError(userMessage(error))
    }
  }

  return (
    <form className="card" onSubmit={handleSubmit(submit)} noValidate aria-label={title}>
      <h2>{title}</h2>
      {formError && (
        <p role="alert" className="alert error">
          {formError}
        </p>
      )}
      <TextField
        label={`${title} amount`}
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
        {submitLabel}
      </button>
    </form>
  )
}
