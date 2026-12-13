import { http, HttpResponse } from 'msw'
import { describe, expect, it } from 'vitest'
import { server } from '../test/server'
import { API_URL, ApiError, NetworkError, apiFetch } from './client'
import { setAccessToken } from './session'

describe('apiFetch', () => {
  it('sends JSON and parses the response', async () => {
    server.use(
      http.post(`${API_URL}/api/v1/echo`, async ({ request }) =>
        HttpResponse.json({ received: await request.json() }),
      ),
    )

    const result = await apiFetch<{ received: { a: number } }>('/api/v1/echo', {
      method: 'POST',
      body: { a: 1 },
    })

    expect(result.received.a).toBe(1)
  })

  it('adds the bearer token only when logged in', async () => {
    server.use(
      http.get(`${API_URL}/api/v1/whoami`, ({ request }) =>
        HttpResponse.json({ auth: request.headers.get('Authorization') }),
      ),
    )

    expect(await apiFetch<{ auth: string | null }>('/api/v1/whoami')).toEqual({ auth: null })

    setAccessToken('abc123')
    expect(await apiFetch<{ auth: string | null }>('/api/v1/whoami')).toEqual({
      auth: 'Bearer abc123',
    })
  })

  it('sends the Idempotency-Key header when given', async () => {
    server.use(
      http.post(`${API_URL}/api/v1/transfers`, ({ request }) =>
        HttpResponse.json({ key: request.headers.get('Idempotency-Key') }),
      ),
    )

    const result = await apiFetch<{ key: string }>('/api/v1/transfers', {
      method: 'POST',
      body: {},
      idempotencyKey: 'k-1',
    })

    expect(result.key).toBe('k-1')
  })

  it('turns Problem Details into an ApiError', async () => {
    server.use(
      http.post(`${API_URL}/api/v1/transfers`, () =>
        HttpResponse.json(
          { status: 422, title: 'Insufficient funds', detail: 'Insufficient funds in account 1' },
          { status: 422 },
        ),
      ),
    )

    const failure = apiFetch('/api/v1/transfers', { method: 'POST', body: {} })

    await expect(failure).rejects.toBeInstanceOf(ApiError)
    await expect(failure).rejects.toMatchObject({
      status: 422,
      message: 'Insufficient funds in account 1',
    })
  })

  it('copes with an error response that has no body', async () => {
    server.use(http.get(`${API_URL}/api/v1/x`, () => new HttpResponse(null, { status: 401 })))

    await expect(apiFetch('/api/v1/x')).rejects.toMatchObject({
      status: 401,
      message: 'Request failed (401)',
    })
  })

  it('reports network failures as NetworkError', async () => {
    server.use(http.get(`${API_URL}/api/v1/down`, () => HttpResponse.error()))

    await expect(apiFetch('/api/v1/down')).rejects.toBeInstanceOf(NetworkError)
  })
})
