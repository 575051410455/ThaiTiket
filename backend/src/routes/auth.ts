import { Hono } from 'hono'
import { z } from 'zod'
import bcrypt from 'bcryptjs'
import { db } from '../db'
import { users } from '../db/schema'
import { eq } from 'drizzle-orm'
import { generateAccessToken, generateRefreshToken, verifyToken, authMiddleware } from '../middleware/auth'
import type { Variables } from '../types'

const auth = new Hono<{ Variables: Variables }>()

const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
  firstName: z.string().min(1),
  lastName: z.string().min(1),
  phone: z.string().optional(),
  nationalId: z.string().optional(),
})

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string(),
})

// Register
auth.post('/register', async (c) => {
  const body = await c.req.json()
  const parsed = registerSchema.safeParse(body)
  if (!parsed.success) {
    return c.json({ error: 'Invalid input', details: parsed.error.flatten() }, 400)
  }

  const { email, password, firstName, lastName, phone, nationalId } = parsed.data

  const existing = await db.query.users.findFirst({ where: eq(users.email, email) })
  if (existing) {
    return c.json({ error: 'Email already registered' }, 409)
  }

  const hashedPassword = await bcrypt.hash(password, 10)
  const [user] = await db.insert(users).values({
    email,
    password: hashedPassword,
    firstName,
    lastName,
    phone,
    nationalId,
    role: 'customer',
  }).returning()

  const tokenPayload = { userId: user.id, email: user.email, role: user.role }
  const accessToken = generateAccessToken(tokenPayload)
  const refreshToken = generateRefreshToken(tokenPayload)

  return c.json({
    user: { id: user.id, email: user.email, firstName: user.firstName, lastName: user.lastName, role: user.role },
    accessToken,
    refreshToken,
  }, 201)
})

// Login
auth.post('/login', async (c) => {
  const body = await c.req.json()
  const parsed = loginSchema.safeParse(body)
  if (!parsed.success) {
    return c.json({ error: 'Invalid input' }, 400)
  }

  const { email, password } = parsed.data
  const user = await db.query.users.findFirst({ where: eq(users.email, email) })
  if (!user) {
    return c.json({ error: 'Invalid email or password' }, 401)
  }

  const validPassword = await bcrypt.compare(password, user.password)
  if (!validPassword) {
    return c.json({ error: 'Invalid email or password' }, 401)
  }

  const tokenPayload = { userId: user.id, email: user.email, role: user.role }
  const accessToken = generateAccessToken(tokenPayload)
  const refreshToken = generateRefreshToken(tokenPayload)

  return c.json({
    user: { id: user.id, email: user.email, firstName: user.firstName, lastName: user.lastName, role: user.role },
    accessToken,
    refreshToken,
  })
})

// Refresh token
auth.post('/refresh', async (c) => {
  const body = await c.req.json()
  const { refreshToken } = body as { refreshToken: string }

  if (!refreshToken) {
    return c.json({ error: 'Refresh token required' }, 400)
  }

  try {
    const payload = verifyToken(refreshToken)
    const user = await db.query.users.findFirst({ where: eq(users.id, payload.userId) })
    if (!user) {
      return c.json({ error: 'User not found' }, 404)
    }

    const tokenPayload = { userId: user.id, email: user.email, role: user.role }
    const newAccessToken = generateAccessToken(tokenPayload)
    const newRefreshToken = generateRefreshToken(tokenPayload)

    return c.json({ accessToken: newAccessToken, refreshToken: newRefreshToken })
  } catch {
    return c.json({ error: 'Invalid refresh token' }, 401)
  }
})

// Logout (client-side token removal)
auth.post('/logout', (c) => {
  return c.json({ message: 'Logged out successfully' })
})

// Get current user
auth.get('/me', authMiddleware, async (c) => {
  const authUser = c.get('user')
  const user = await db.query.users.findFirst({ where: eq(users.id, authUser.id) })
  if (!user) {
    return c.json({ error: 'User not found' }, 404)
  }

  return c.json({
    id: user.id,
    email: user.email,
    firstName: user.firstName,
    lastName: user.lastName,
    phone: user.phone,
    role: user.role,
    createdAt: user.createdAt,
  })
})

export default auth
