import { createMiddleware } from 'hono/factory'
import jwt from 'jsonwebtoken'
import type { Variables, JwtPayload } from '../types'

const JWT_SECRET = process.env.JWT_SECRET || 'thaiticket-jwt-secret-key-2024'

export function generateAccessToken(payload: JwtPayload): string {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: '15m' })
}

export function generateRefreshToken(payload: JwtPayload): string {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: '7d' })
}

export function verifyToken(token: string): JwtPayload {
  return jwt.verify(token, JWT_SECRET) as JwtPayload
}

export const authMiddleware = createMiddleware<{ Variables: Variables }>(async (c, next) => {
  const authHeader = c.req.header('Authorization')
  if (!authHeader?.startsWith('Bearer ')) {
    return c.json({ error: 'Unauthorized' }, 401)
  }

  const token = authHeader.substring(7)
  try {
    const payload = verifyToken(token)
    c.set('user', {
      id: payload.userId,
      email: payload.email,
      firstName: '',
      lastName: '',
      role: payload.role,
    })
    await next()
  } catch {
    return c.json({ error: 'Invalid or expired token' }, 401)
  }
})

export const adminMiddleware = createMiddleware<{ Variables: Variables }>(async (c, next) => {
  const user = c.get('user')
  if (user.role !== 'admin') {
    return c.json({ error: 'Admin access required' }, 403)
  }
  await next()
})

export const organizerMiddleware = createMiddleware<{ Variables: Variables }>(async (c, next) => {
  const user = c.get('user')
  if (user.role !== 'organizer' && user.role !== 'admin') {
    return c.json({ error: 'Organizer access required' }, 403)
  }
  await next()
})
