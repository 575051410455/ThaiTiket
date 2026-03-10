import { Hono } from 'hono'
import { z } from 'zod'
import { db } from '../db'
import { orders, orderItems, ticketZones, seats } from '../db/schema'
import { eq, desc, and, sql } from 'drizzle-orm'
import { authMiddleware } from '../middleware/auth'
import { generateOrderNumber, generateTicketCode, generateTicketQRData } from '../services/qrService'
import { completeQueueSession } from '../services/queueService'
import { lockSeat, unlockUserSeats } from '../services/seatLockService'
import type { Variables } from '../types'

const ordersRouter = new Hono<{ Variables: Variables }>()

const createOrderSchema = z.object({
  eventId: z.string().uuid(),
  items: z.array(z.object({
    zoneId: z.string().uuid(),
    quantity: z.number().min(1).max(4),
    seatIds: z.array(z.string().uuid()).optional(),
  })),
})

// Create order
ordersRouter.post('/', authMiddleware, async (c) => {
  const user = c.get('user')
  const body = await c.req.json()
  const parsed = createOrderSchema.safeParse(body)
  if (!parsed.success) {
    return c.json({ error: 'Invalid input', details: parsed.error.flatten() }, 400)
  }

  const { eventId, items } = parsed.data

  // Calculate totals
  let totalAmount = 0
  const orderItemValues = []

  for (const item of items) {
    const zone = await db.query.ticketZones.findFirst({
      where: eq(ticketZones.id, item.zoneId),
    })
    if (!zone) {
      return c.json({ error: `Zone ${item.zoneId} not found` }, 404)
    }
    if (zone.availableSeats < item.quantity) {
      return c.json({ error: `Not enough seats in ${zone.name}` }, 400)
    }

    const unitPrice = Number(zone.price)
    totalAmount += unitPrice * item.quantity

    // If specific seats selected
    if (item.seatIds && item.seatIds.length > 0) {
      for (const seatId of item.seatIds) {
        const locked = lockSeat(seatId, user.id, 15 * 60 * 1000)
        if (!locked) {
          unlockUserSeats(user.id)
          return c.json({ error: 'Some seats are no longer available' }, 409)
        }

        const ticketCode = generateTicketCode(eventId)
        orderItemValues.push({
          zoneId: item.zoneId,
          seatId,
          quantity: 1,
          unitPrice: unitPrice.toFixed(2),
          ticketCode,
        })
      }
    } else {
      // General admission
      for (let i = 0; i < item.quantity; i++) {
        const ticketCode = generateTicketCode(eventId)
        orderItemValues.push({
          zoneId: item.zoneId,
          quantity: 1,
          unitPrice: unitPrice.toFixed(2),
          ticketCode,
        })
      }
    }
  }

  const serviceFee = Math.round(totalAmount * 0.05) // 5% service fee
  const orderNumber = generateOrderNumber()

  const [order] = await db.insert(orders).values({
    orderNumber,
    userId: user.id,
    eventId,
    totalAmount: (totalAmount + serviceFee).toFixed(2),
    serviceFee: serviceFee.toFixed(2),
    status: 'pending',
    expiresAt: new Date(Date.now() + 15 * 60 * 1000),
  }).returning()

  // Create order items
  for (const itemVal of orderItemValues) {
    await db.insert(orderItems).values({
      orderId: order.id,
      ...itemVal,
    })
  }

  // Complete queue session
  await completeQueueSession(eventId, user.id)

  return c.json({
    ...order,
    items: orderItemValues,
  }, 201)
})

// Get user orders
ordersRouter.get('/', authMiddleware, async (c) => {
  const user = c.get('user')
  const { status } = c.req.query()

  let whereClause = eq(orders.userId, user.id)

  const userOrders = await db.query.orders.findMany({
    where: whereClause,
    with: {
      event: {
        with: { venue: true },
      },
      items: {
        with: { zone: true },
      },
    },
    orderBy: desc(orders.createdAt),
  })

  const filtered = status
    ? userOrders.filter(o => o.status === status)
    : userOrders

  return c.json(filtered)
})

// Get order by order number
ordersRouter.get('/:orderNumber', authMiddleware, async (c) => {
  const orderNumber = c.req.param('orderNumber')
  const user = c.get('user')

  const order = await db.query.orders.findFirst({
    where: and(eq(orders.orderNumber, orderNumber), eq(orders.userId, user.id)),
    with: {
      event: { with: { venue: true } },
      items: { with: { zone: true, seat: true } },
      payments: true,
    },
  })

  if (!order) {
    return c.json({ error: 'Order not found' }, 404)
  }

  return c.json(order)
})

// Cancel order
ordersRouter.post('/:id/cancel', authMiddleware, async (c) => {
  const id = c.req.param('id')
  const user = c.get('user')

  const order = await db.query.orders.findFirst({
    where: and(eq(orders.id, id), eq(orders.userId, user.id)),
  })

  if (!order) {
    return c.json({ error: 'Order not found' }, 404)
  }

  if (order.status === 'paid') {
    return c.json({ error: 'Cannot cancel paid order' }, 400)
  }

  await db.update(orders)
    .set({ status: 'cancelled' })
    .where(eq(orders.id, id))

  // Release seats
  unlockUserSeats(user.id)

  return c.json({ message: 'Order cancelled' })
})

export default ordersRouter
