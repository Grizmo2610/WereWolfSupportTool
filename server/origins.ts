export function isAllowedOrigin(origin: string | null, allowedOrigins: string): origin is string {
  if (!origin) return false
  return allowedOrigins.split(',').some((entry) => {
    const allowed = entry.trim()
    if (!allowed.endsWith(':*')) return origin === allowed
    const host = allowed.slice(0, -2)
    return origin === host || (origin.startsWith(`${host}:`) && /^\d+$/.test(origin.slice(host.length + 1)))
  })
}
