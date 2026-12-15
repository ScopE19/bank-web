import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { renderApp } from './test/render'

describe('routing', () => {
  it('sends anonymous users from a private page to the login page', () => {
    renderApp('/accounts')

    expect(screen.getByRole('heading', { name: /sign in/i })).toBeInTheDocument()
  })

  it('shows a not-found page for unknown URLs', () => {
    renderApp('/definitely-not-a-page')

    expect(screen.getByRole('heading', { name: /page not found/i })).toBeInTheDocument()
  })
})
