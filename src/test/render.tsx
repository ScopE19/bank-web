import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render } from '@testing-library/react'
import type { ReactElement } from 'react'
import { MemoryRouter, Route, Routes } from 'react-router'
import App from '../App'
import { AuthProvider } from '../features/auth/AuthProvider'

function testQueryClient() {
  // No retries in tests: a failing request should fail immediately and visibly.
  return new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  })
}

function Providers({ route, children }: { route: string; children: ReactElement }) {
  return (
    <QueryClientProvider client={testQueryClient()}>
      <MemoryRouter initialEntries={[route]}>
        <AuthProvider>{children}</AuthProvider>
      </MemoryRouter>
    </QueryClientProvider>
  )
}

/** Render the whole app at a URL (use for flows that cross pages, like login). */
export function renderApp(route = '/') {
  return render(
    <Providers route={route}>
      <App />
    </Providers>,
  )
}

/** Render ONE page at a URL pattern (use to test a screen in isolation). */
export function renderPage(element: ReactElement, path: string, route: string = path) {
  return render(
    <Providers route={route}>
      <Routes>
        <Route path={path} element={element} />
      </Routes>
    </Providers>,
  )
}
