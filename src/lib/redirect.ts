const DEFAULT_PATH = '/accounts'

/** Reads the "where was the user going" value from router state, allowing only same-site paths. */
export function redirectPathFrom(state: unknown): string {
  if (typeof state === 'object' && state !== null && 'from' in state) {
    const from = (state as { from?: { pathname?: unknown } }).from
    const path = from?.pathname
    if (typeof path === 'string' && path.startsWith('/') && !path.startsWith('//')) {
      return path
    }
  }
  return DEFAULT_PATH
}
