import { Link } from 'react-router'

export function NotFoundPage() {
  return (
    <main className="container">
      <h1>Page not found</h1>
      <p>
        <Link to="/accounts">Go to your accounts</Link>
      </p>
    </main>
  )
}
