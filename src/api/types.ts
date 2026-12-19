export interface UserResponse {
  id: string
  email: string
  fullName: string
}

export interface TokenResponse {
  accessToken: string
  tokenType: string
  expiresInSeconds: number
}

export interface AccountResponse {
  accountNumber: string
  balance: number
  createdAt: string // ISO 8601 timestamp
}

export type TransactionType = 'DEPOSIT' | 'WITHDRAWAL' | 'TRANSFER'
export type Direction = 'IN' | 'OUT'

export interface TransactionResponse {
  id: string
  type: TransactionType
  amount: number
  createdAt: string
}

export interface StatementLineResponse {
  transaction: TransactionResponse
  direction: Direction
}

export interface PageResponse<T> {
  items: T[]
  page: number // zero-based
  size: number
  totalElements: number
  totalPages: number
}

/** RFC 9457 error body produced by the backend's GlobalExceptionHandler. */
export interface ProblemDetail {
  status: number
  title?: string
  detail?: string
  errors?: Record<string, string> // field name -> message (validation errors)
}
