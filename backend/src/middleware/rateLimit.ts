import { createMiddleware } from 'hono/factory'

const rateLimitStore = new Map<string, { count: number; resetAt: number }>()

export function rateLimit(maxRequests: number, windowMs: number) {
  return createMiddleware(async (c, next) => {
    const ip = c.req.header('x-forwarded-for') || c.req.header('x-real-ip') || 'unknown'
    const key = `${ip}:${c.req.path}`
    const now = Date.now()

    const entry = rateLimitStore.get(key)
    if (entry && entry.resetAt > now) {
      if (entry.count >= maxRequests) {
        return c.json({ error: 'Too many requests' }, 429)
      }
      entry.count++
    } else {
      rateLimitStore.set(key, { count: 1, resetAt: now + windowMs })
    }

    await next()
  })
}
