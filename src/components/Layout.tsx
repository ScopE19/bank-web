import { NavLink, Outlet } from 'react-router'
import { useAuth } from '../features/auth/useAuth'

export function Layout() {
  const { user, logout } = useAuth()

  return (
    <>
      <header className="header">
        <div className="header-inner">
          <span className="brand">Bank</span>
          <nav aria-label="Main">
            <NavLink to="/accounts">Accounts</NavLink>
            <NavLink to="/transfer">Transfer</NavLink>
          </nav>
          <span className="muted">{user?.fullName}</span>
          <button type="button" onClick={logout}>
            Log out
          </button>
        </div>
      </header>
      <main className="container">
        <Outlet />
      </main>
    </>
  )
}
