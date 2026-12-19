import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { describe, expect, it, vi } from 'vitest'
import { API_URL } from '../../api/client'
import { renderApp } from '../../test/render'
import { server } from '../../test/server'

describe('registration', () => {
  it('blocks a short password without calling the server', async () => {
    const called = vi.fn()
    server.use(
      http.post(`${API_URL}/api/v1/auth/register`, () => {
        called()
        return HttpResponse.json({}, { status: 201 })
      }),
    )
    const user = userEvent.setup()
    renderApp('/register')

    await user.type(screen.getByLabelText('Full name'), 'Alice')
    await user.type(screen.getByLabelText('Email'), 'alice@example.com')
    await user.type(screen.getByLabelText(/password/i), 'short')
    await user.click(screen.getByRole('button', { name: /create account/i }))

    expect(await screen.findByText('Use at least 12 characters')).toBeInTheDocument()
    expect(called).not.toHaveBeenCalled()
  })

  it('shows field errors returned by the server under the right input', async () => {
    server.use(
      http.post(`${API_URL}/api/v1/auth/register`, () =>
        HttpResponse.json(
          {
            status: 400,
            title: 'Validation failed',
            errors: { email: 'must be a well-formed email address' },
          },
          { status: 400 },
        ),
      ),
    )
    const user = userEvent.setup()
    renderApp('/register')

    await user.type(screen.getByLabelText('Full name'), 'Alice')
    await user.type(screen.getByLabelText('Email'), 'alice@example.com')
    await user.type(screen.getByLabelText(/password/i), 'correct-horse-battery')
    await user.click(screen.getByRole('button', { name: /create account/i }))

    expect(await screen.findByText('must be a well-formed email address')).toBeInTheDocument()
  })
})
