import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link, Navigate } from 'react-router'
import { authApi } from '../../api/auth'
import { TextField } from '../../components/TextField'
import { userMessage } from '../../lib/errors'
import { applyFieldErrors } from '../../lib/form'
import { EMAIL_PATTERN } from '../../lib/validation'
import { useAuth } from './useAuth'

interface RegisterValues {
  fullName: string
  email: string
  password: string
}

export function RegisterPage() {
  const { user, login } = useAuth()
  const [formError, setFormError] = useState<string | null>(null)
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<RegisterValues>()

  if (user) {
    return <Navigate to="/accounts" replace />
  }

  async function onSubmit(values: RegisterValues) {
    setFormError(null)
    try {
      await authApi.register(values)
      await login(values.email, values.password) // if this fails the user can still sign in manually
    } catch (error) {
      if (!applyFieldErrors(error, setError)) {
        setFormError(userMessage(error))
      }
    }
  }

  return (
    <main className="container narrow">
      <h1>Create account</h1>
      {formError && (
        <p role="alert" className="alert error">
          {formError}
        </p>
      )}
      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <TextField
          label="Full name"
          autoComplete="name"
          error={errors.fullName?.message}
          {...register('fullName', {
            required: 'Enter your name',
            maxLength: { value: 100, message: 'Use at most 100 characters' },
          })}
        />
        <TextField
          label="Email"
          type="email"
          autoComplete="username"
          error={errors.email?.message}
          {...register('email', {
            required: 'Enter your email',
            pattern: { value: EMAIL_PATTERN, message: 'Enter a valid email address' },
          })}
        />
        <TextField
          label="Password (12 to 72 characters)"
          type="password"
          autoComplete="new-password"
          error={errors.password?.message}
          {...register('password', {
            required: 'Choose a password',
            minLength: { value: 12, message: 'Use at least 12 characters' },
            maxLength: { value: 72, message: 'Use at most 72 characters' },
          })}
        />
        <button type="submit" className="primary" disabled={isSubmitting}>
          {isSubmitting ? 'Creating…' : 'Create account'}
        </button>
      </form>
      <p>
        Already registered? <Link to="/login">Sign in</Link>
      </p>
    </main>
  )
}
