/** A fresh unique key for one transfer intent. Requires a secure context (HTTPS or localhost). */
export function newIdempotencyKey(): string {
  return crypto.randomUUID()
}