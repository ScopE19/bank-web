import { apiFetch } from './client'
import type { TokenResponse, UserResponse } from './types'

export interface Credentials {
  email: string
  password: string
}

export interface RegistrationData extends Credentials {
  fullName: string
}

export const authApi = {
  register: (data: RegistrationData) =>
    apiFetch<UserResponse>('/api/v1/auth/register', { method: 'POST', body: data }),
  login: (credentials: Credentials) =>
    apiFetch<TokenResponse>('/api/v1/auth/login', { method: 'POST', body: credentials }),
  me: () => apiFetch<UserResponse>('/api/v1/auth/me'),
}
