import { Hono } from 'hono'
import { cors } from 'hono/cors'
import { logger } from 'hono/logger'
import auth from './routes/auth'
import eventsRouter from './routes/events'
import queueRouter from './routes/queue'
import ordersRouter from './routes/orders'
import paymentsRouter from './routes/payments'
import ticketsRouter from './routes/tickets'
import adminRouter from './routes/admin'
import { db } from './db'
import { categories } from './db/schema'

const app = new Hono()

// Middleware
app.use('*', logger())
app.use('*', cors({
  origin: ['http://localhost:5173', 'http://localhost'],
  credentials: true,
}))

// Routes
app.route('/api/auth', auth)
app.route('/api/events', eventsRouter)
app.route('/api/queue', queueRouter)
app.route('/api/orders', ordersRouter)
app.route('/api/payments', paymentsRouter)
app.route('/api/tickets', ticketsRouter)
app.route('/api/admin', adminRouter)

// Categories endpoint (public)
app.get('/api/categories', async (c) => {
  const allCategories = await db.query.categories.findMany()
  return c.json(allCategories)
})

// Health check
app.get('/api/health', (c) => c.json({ status: 'ok', timestamp: new Date().toISOString() }))

const port = Number(process.env.PORT) || 3001
console.log(`Server running on port ${port}`)

export default {
  port,
  fetch: app.fetch,
}
