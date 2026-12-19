import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { describe, expect, it } from 'vitest'
import { API_URL } from '../../api/client'
import type { AccountResponse } from '../../api/types'
import { renderPage } from '../../test/render'
import { server } from '../../test/server'
import { AccountsPage } from './AccountsPage'

const url = `${API_URL}/api/v1/accounts`
const account = (n: string, balance: number): AccountResponse => ({
  accountNumber: n,
  balance,
  createdAt: '2026-01-01T10:00:00Z',
})

describe('AccountsPage', () => {
  it('shows a loading state, then the accounts with formatted balances', async () => {
    server.use(http.get(url, () => HttpResponse.json([account('000000000001', 1234.5)])))
    renderPage(<AccountsPage />, '/accounts')

    expect(screen.getByRole('status')).toHaveTextContent(/loading/i)
    expect(await screen.findByText('$1,234.50')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /000000000001/ })).toHaveAttribute(
      'href',
      '/accounts/000000000001',
    )
  })

  it('shows an empty state', async () => {
    server.use(http.get(url, () => HttpResponse.json([])))
    renderPage(<AccountsPage />, '/accounts')

    expect(await screen.findByText(/no accounts yet/i)).toBeInTheDocument()
  })

  it('shows a safe error message and recovers when retrying', async () => {
    server.use(
      http.get(url, () =>
        HttpResponse.json(
          { status: 500, title: 'NullPointerException at Foo.java:42' },
          { status: 500 },
        ),
      ),
    )
    const user = userEvent.setup()
    renderPage(<AccountsPage />, '/accounts')

    const alert = await screen.findByRole('alert')
    expect(alert).toHaveTextContent(/something went wrong/i)
    expect(alert).not.toHaveTextContent(/NullPointer/) // server internals never reach users

    server.use(http.get(url, () => HttpResponse.json([]))) // the server "recovers"
    await user.click(screen.getByRole('button', { name: /try again/i }))

    expect(await screen.findByText(/no accounts yet/i)).toBeInTheDocument()
  })

  it('opens a new account and refreshes the list', async () => {
    let accounts: AccountResponse[] = []
    server.use(
      http.get(url, () => HttpResponse.json(accounts)),
      http.post(url, () => {
        const created = account('000000000042', 0)
        accounts = [created]
        return HttpResponse.json(created, { status: 201 })
      }),
    )
    const user = userEvent.setup()
    renderPage(<AccountsPage />, '/accounts')

    await user.click(await screen.findByRole('button', { name: /open new account/i }))

    expect(await screen.findByRole('link', { name: /000000000042/ })).toBeInTheDocument()
  })
})
