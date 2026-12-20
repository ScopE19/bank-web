import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { describe, expect, it } from 'vitest'
import { API_URL } from '../../api/client'
import { renderPage } from '../../test/render'
import { server } from '../../test/server'
import { AccountDetailsPage } from './AccountDetailsPage'

const url = `${API_URL}/api/v1/accounts/000000000001`
const PATH = '/accounts/:accountNumber'
const ROUTE = '/accounts/000000000001'

const emptyHistory = { items: [], page: 0, size: 10, totalElements: 0, totalPages: 0 }

describe('AccountDetailsPage', () => {
  it('deposits money, sends the amount as a number and shows the new balance', async () => {
    let balance = 100
    let sentAmount: unknown = null
    server.use(
      http.get(url, () =>
        HttpResponse.json({
          accountNumber: '000000000001',
          balance,
          createdAt: '2026-01-01T00:00:00Z',
        }),
      ),
      http.get(`${url}/transactions`, () => HttpResponse.json(emptyHistory)),
      http.post(`${url}/deposits`, async ({ request }) => {
        const body = (await request.json()) as { amount: number }
        sentAmount = body.amount
        balance += body.amount
        return HttpResponse.json(
          { id: 't1', type: 'DEPOSIT', amount: body.amount, createdAt: '2026-01-01T00:00:00Z' },
          { status: 201 },
        )
      }),
    )
    const user = userEvent.setup()
    renderPage(<AccountDetailsPage />, PATH, ROUTE)

    expect(await screen.findByText('$100.00')).toBeInTheDocument()
    await user.type(screen.getByLabelText('Deposit amount'), '25.50')
    await user.click(screen.getByRole('button', { name: 'Deposit' }))

    expect(await screen.findByText('$125.50')).toBeInTheDocument()
    expect(sentAmount).toBe(25.5)
  })

  it('rejects an invalid amount without calling the server', async () => {
    server.use(
      http.get(url, () =>
        HttpResponse.json({
          accountNumber: '000000000001',
          balance: 1,
          createdAt: '2026-01-01T00:00:00Z',
        }),
      ),
      http.get(`${url}/transactions`, () => HttpResponse.json(emptyHistory)),
    )
    const user = userEvent.setup()
    renderPage(<AccountDetailsPage />, PATH, ROUTE)

    await screen.findByText('$1.00')
    await user.type(screen.getByLabelText('Withdraw amount'), '1.001')
    await user.click(screen.getByRole('button', { name: 'Withdraw' }))

    expect(await screen.findByText(/at most 2 decimals/i)).toBeInTheDocument()
  })

  it('shows the server message for insufficient funds', async () => {
    server.use(
      http.get(url, () =>
        HttpResponse.json({
          accountNumber: '000000000001',
          balance: 5,
          createdAt: '2026-01-01T00:00:00Z',
        }),
      ),
      http.get(`${url}/transactions`, () => HttpResponse.json(emptyHistory)),
      http.post(`${url}/withdrawals`, () =>
        HttpResponse.json(
          {
            status: 422,
            title: 'Insufficient funds',
            detail: 'Insufficient funds in account 000000000001',
          },
          { status: 422 },
        ),
      ),
    )
    const user = userEvent.setup()
    renderPage(<AccountDetailsPage />, PATH, ROUTE)

    await screen.findByText('$5.00')
    await user.type(screen.getByLabelText('Withdraw amount'), '50')
    await user.click(screen.getByRole('button', { name: 'Withdraw' }))

    expect(await screen.findByRole('alert')).toHaveTextContent(/insufficient funds/i)
  })

  it('loads the next page of history', async () => {
    const requested: number[] = []
    server.use(
      http.get(url, () =>
        HttpResponse.json({
          accountNumber: '000000000001',
          balance: 0,
          createdAt: '2026-01-01T00:00:00Z',
        }),
      ),
      http.get(`${url}/transactions`, ({ request }) => {
        const page = Number(new URL(request.url).searchParams.get('page'))
        requested.push(page)
        return HttpResponse.json({
          items: [
            {
              transaction: {
                id: `t${page}`,
                type: 'DEPOSIT',
                amount: 10 + page,
                createdAt: '2026-01-01T10:00:00Z',
              },
              direction: 'IN',
            },
          ],
          page,
          size: 10,
          totalElements: 11,
          totalPages: 2,
        })
      }),
    )
    const user = userEvent.setup()
    renderPage(<AccountDetailsPage />, PATH, ROUTE)

    expect(await screen.findByText('+$10.00')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: /next/i }))

    expect(await screen.findByText('+$11.00')).toBeInTheDocument()
    expect(requested).toEqual([0, 1])
  })
})
