import { useQueryClient } from '@tanstack/react-query'
import { useCallback, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { authApi } from '../../api/auth'
import { setAccessToken } from '../../api/session'
import type { UserResponse } from '../../api/types'
import { AuthContext } from './auth-context'

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient()
  const [user, setUser] = useState<UserResponse | null>(null)

  const login = useCallback(async (email: string, password: string) => {
    const token = await authApi.login({ email, password })
    setAccessToken(token.accessToken)
    try {
      setUser(await authApi.me())
    } catch (error) {
      setAccessToken(null) // do not stay half logged in
      throw error
    }
  }, [])

  const logout = useCallback(() => {
    setAccessToken(null)
    setUser(null)
    queryClient.clear() // never show the next user the previous user's data
  }, [queryClient])

  const value = useMemo(() => ({ user, login, logout }), [user, login, logout])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}