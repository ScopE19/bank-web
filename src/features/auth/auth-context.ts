import { createContext } from 'react'
import type { UserResponse } from '../../api/types'

export interface AuthContextValue {
  user: UserResponse | null
  login: (email: string, password: string) => Promise<void>
  logout: () => void
}

export const AuthContext = createContext<AuthContextValue | null>(null)
