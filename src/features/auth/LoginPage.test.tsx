import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { describe, expect, it, vi } from 'vitest'
import { API_URL } from '../../api/client'
import { renderApp } from '../../test/render'
import { server } from '../../test/server'

const alice = { id: 'u1', email: 'alice@example.com', fullName: 'Alice' }

describe('login', () => {
  it('signs in and shows the private area', async () => {
    server.use(
      http.post(`${API_URL}/api/v1/auth/login`, () =>
        HttpResponse.json({ accessToken: 'token-1', tokenType: 'Bearer', expiresInSeconds: 900 }),
      ),
      http.get(`${API_URL}/api/v1/auth/me`, () => HttpResponse.json(alice)),
    )
    const user = userEvent.setup()
    renderApp('/login')

    await user.type(screen.getByLabelText('Email'), 'alice@example.com')
    await user.type(screen.getByLabelText('Password'), 'correct-horse-battery')
    await user.click(screen.getByRole('button', { name: /sign in/i }))

    expect(await screen.findByText('Alice')).toBeInTheDocument() // name in the header
    expect(screen.getByRole('heading', { name: /your accounts/i })).toBeInTheDocument()
  })

  it('shows the server message when credentials are wrong', async () => {
    server.use(
      http.post(`${API_URL}/api/v1/auth/login`, () =>
        HttpResponse.json(
          { status: 401, title: 'Unauthorized', detail: 'Invalid email or password' },
          { status: 401 },
        ),
      ),
    )
    const user = userEvent.setup()
    renderApp('/login')

    await user.type(screen.getByLabelText('Email'), 'alice@example.com')
    await user.type(screen.getByLabelText('Password'), 'wrong-password-123')
    await user.click(screen.getByRole('button', { name: /sign in/i }))

    expect(await screen.findByRole('alert')).toHaveTextContent('Invalid email or password')
  })

  it('does not call the server when the form is empty', async () => {
    const called = vi.fn()
    server.use(
      http.post(`${API_URL}/api/v1/auth/login`, () => {
        called()
        return HttpResponse.json({})
      }),
    )
    const user = userEvent.setup()
    renderApp('/login')

    await user.click(screen.getByRole('button', { name: /sign in/i }))

    expect(await screen.findByText('Enter your email')).toBeInTheDocument()
    expect(screen.getByText('Enter your password')).toBeInTheDocument()
    expect(called).not.toHaveBeenCalled()
  })
})
