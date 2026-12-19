import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link, Navigate, useLocation } from 'react-router'
import { TextField } from '../../components/TextField'
import { userMessage } from '../../lib/errors'
import { redirectPathFrom } from '../../lib/redirect'
import { useAuth } from './useAuth'
import { EMAIL_PATTERN } from '../../lib/validation'

interface LoginValues {
  email: string
  password: string
}

export function LoginPage() {
  const { user, login } = useAuth()
  const location = useLocation()
  const [formError, setFormError] = useState<string | null>(null)
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>()

  // Hooks first, early return after: the rules of hooks.
  if (user) {
    return <Navigate to={redirectPathFrom(location.state)} replace />
  }

  async function onSubmit(values: LoginValues) {
    setFormError(null)
    try {
      await login(values.email, values.password)
    } catch (error) {
      setFormError(userMessage(error))
    }
  }

  return (
    <main className="container narrow">
      <h1>Sign in</h1>
      {formError && (
        <p role="alert" className="alert error">
          {formError}
        </p>
      )}
      <form onSubmit={handleSubmit(onSubmit)} noValidate>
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
          label="Password"
          type="password"
          autoComplete="current-password"
          error={errors.password?.message}
          {...register('password', { required: 'Enter your password' })}
        />
        <button type="submit" className="primary" disabled={isSubmitting}>
          {isSubmitting ? 'Signing in…' : 'Sign in'}
        </button>
      </form>
      <p>
        No account yet? <Link to="/register">Create one</Link>
      </p>
    </main>
  )
}
