import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { describe, expect, it, vi } from 'vitest'
import { API_URL } from '../../api/client'
import { renderPage } from '../../test/render'
import { server } from '../../test/server'
import { TransferPage } from './TransferPage'

// Deterministic keys: key-1, key-2, ...
vi.mock('../../lib/idempotency', () => {
  let counter = 0
  return { newIdempotencyKey: () => `key-${++counter}` }
})

const accountsUrl = `${API_URL}/api/v1/accounts`
const transfersUrl = `${API_URL}/api/v1/transfers`
const accounts = [{ accountNumber: '000000000001', balance: 100, createdAt: '2026-01-01T00:00:00Z' }]
const receipt = { id: 't1', type: 'TRANSFER', amount: 10, createdAt: '2026-01-01T00:00:00Z' }

describe('TransferPage', () => {
  it('retries a failed transfer with the same key and uses a new key after success', async () => {
    const keys: (string | null)[] = []
    let attempt = 0
    server.use(
      http.get(accountsUrl, () => HttpResponse.json(accounts)),
      http.post(transfersUrl, ({ request }) => {
        keys.push(request.headers.get('Idempotency-Key'))
        attempt += 1
        if (attempt === 1) {
          return HttpResponse.json({ status: 500, title: 'Internal Server Error' }, { status: 500 })
        }
        return HttpResponse.json(receipt, { status: 201 })
      }),
    )
    const user = userEvent.setup()
    renderPage(<TransferPage />, '/transfer')

    async function send() {
      await user.clear(screen.getByLabelText(/to account/i))
      await user.type(screen.getByLabelText(/to account/i), '000000000002')
      await user.clear(screen.getByLabelText(/amount/i))
      await user.type(screen.getByLabelText(/amount/i), '10')
      await user.click(screen.getByRole('button', { name: /send/i }))
    }

    await screen.findByLabelText(/from account/i)

    await send() // attempt 1: server error
    expect(await screen.findByRole('alert')).toHaveTextContent(/something went wrong/i)

    await send() // attempt 2: retry of the SAME intent
    expect(await screen.findByText(/transfer completed/i)).toBeInTheDocument()
    expect(keys[0]).toBe(keys[1])

    await send() // attempt 3: a NEW transfer
    await waitFor(() => expect(keys).toHaveLength(3))
    expect(keys[2]).not.toBe(keys[1])
  })

  it('sends the amount as a number to the right accounts', async () => {
    let body: unknown = null
    server.use(
      http.get(accountsUrl, () => HttpResponse.json(accounts)),
      http.post(transfersUrl, async ({ request }) => {
        body = await request.json()
        return HttpResponse.json(receipt, { status: 201 })
      }),
    )
    const user = userEvent.setup()
    renderPage(<TransferPage />, '/transfer')

    await user.type(await screen.findByLabelText(/to account/i), '000000000002')
    await user.type(screen.getByLabelText(/amount/i), '12.50')
    await user.click(screen.getByRole('button', { name: /send/i }))

    expect(await screen.findByText(/transfer completed/i)).toBeInTheDocument()
    expect(body).toEqual({ fromAccountNumber: '000000000001', toAccountNumber: '000000000002', amount: 12.5 })
  })

  it('blocks a transfer to the same account before calling the server', async () => {
    const called = vi.fn()
    server.use(
      http.get(accountsUrl, () => HttpResponse.json(accounts)),
      http.post(transfersUrl, () => {
        called()
        return HttpResponse.json(receipt, { status: 201 })
      }),
    )
    const user = userEvent.setup()
    renderPage(<TransferPage />, '/transfer')

    await user.type(await screen.findByLabelText(/to account/i), '000000000001')
    await user.type(screen.getByLabelText(/amount/i), '5')
    await user.click(screen.getByRole('button', { name: /send/i }))

    expect(await screen.findByText(/different destination/i)).toBeInTheDocument()
    expect(called).not.toHaveBeenCalled()
  })
})