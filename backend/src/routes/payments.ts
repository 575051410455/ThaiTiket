import { Hono } from 'hono'
import { db } from '../db'
import { orders, payments } from '../db/schema'
import { eq } from 'drizzle-orm'
import { authMiddleware } from '../middleware/auth'
import { initiatePayment, processPayment } from '../services/paymentService'
import type { Variables } from '../types'

const paymentsRouter = new Hono<{ Variables: Variables }>()

// Initiate payment
paymentsRouter.post('/initiate', authMiddleware, async (c) => {
  const user = c.get('user')
  const { orderId, method } = await c.req.json() as { orderId: string; method: string }

  const order = await db.query.orders.findFirst({
    where: eq(orders.id, orderId),
  })

  if (!order) {
    return c.json({ error: 'Order not found' }, 404)
  }
  if (order.userId !== user.id) {
    return c.json({ error: 'Unauthorized' }, 403)
  }
  if (order.status !== 'pending' && order.status !== 'awaiting_payment') {
    return c.json({ error: 'Order cannot be paid' }, 400)
  }

  const result = await initiatePayment(orderId, method, Number(order.totalAmount))
  return c.json(result)
})

// Payment webhook (simulate)
paymentsRouter.post('/webhook', async (c) => {
  const { paymentId, transactionId, status } = await c.req.json() as {
    paymentId: string; transactionId: string; status: string
  }

  if (status === 'success') {
    const payment = await processPayment(paymentId, transactionId)
    return c.json({ success: true, payment })
  }

  return c.json({ success: false })
})

// Simulate payment (for demo)
paymentsRouter.post('/simulate', authMiddleware, async (c) => {
  const { orderId } = await c.req.json() as { orderId: string }

  const order = await db.query.orders.findFirst({
    where: eq(orders.id, orderId),
    with: { payments: true },
  })

  if (!order) {
    return c.json({ error: 'Order not found' }, 404)
  }

  const pendingPayment = order.payments.find(p => p.status === 'pending')
  if (pendingPayment) {
    const txId = `SIM-${Date.now()}`
    const payment = await processPayment(pendingPayment.id, txId)
    return c.json({ success: true, payment })
  }

  return c.json({ error: 'No pending payment found' }, 400)
})

// Get payment status
paymentsRouter.get('/status/:orderId', authMiddleware, async (c) => {
  const orderId = c.req.param('orderId')
  const orderPayments = await db.query.payments.findMany({
    where: eq(payments.orderId, orderId),
  })

  return c.json(orderPayments)
})

export default paymentsRouter
