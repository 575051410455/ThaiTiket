import { Hono } from 'hono'
import { db } from '../db'
import { orderItems, orders } from '../db/schema'
import { eq, and } from 'drizzle-orm'
import { authMiddleware } from '../middleware/auth'
import { generateTicketQRData, generateQRImage, verifyTicketQR } from '../services/qrService'
import type { Variables } from '../types'

const ticketsRouter = new Hono<{ Variables: Variables }>()

// Get all tickets for user
ticketsRouter.get('/', authMiddleware, async (c) => {
  const user = c.get('user')

  const userOrders = await db.query.orders.findMany({
    where: and(eq(orders.userId, user.id), eq(orders.status, 'paid')),
    with: {
      event: { with: { venue: true } },
      items: { with: { zone: true, seat: true } },
    },
  })

  const tickets = userOrders.flatMap(order =>
    order.items.map(item => ({
      ticketCode: item.ticketCode,
      event: order.event,
      zone: item.zone,
      seat: item.seat,
      status: item.status,
      orderNumber: order.orderNumber,
      purchaseDate: order.createdAt,
    }))
  )

  return c.json(tickets)
})

// Get QR code for ticket
ticketsRouter.get('/:code/qr', authMiddleware, async (c) => {
  const code = c.req.param('code')
  const user = c.get('user')

  const item = await db.query.orderItems.findFirst({
    where: eq(orderItems.ticketCode, code),
    with: {
      order: true,
    },
  })

  if (!item || item.order.userId !== user.id) {
    return c.json({ error: 'Ticket not found' }, 404)
  }

  const qrData = generateTicketQRData(code, item.order.eventId)
  const qrImage = await generateQRImage(qrData)

  return c.json({ qrCode: qrImage, ticketCode: code })
})

// Verify ticket (for scanner)
ticketsRouter.post('/verify', async (c) => {
  const { qrData } = await c.req.json() as { qrData: string }

  const result = verifyTicketQR(qrData)
  if (!result.valid || !result.ticketCode) {
    return c.json({ valid: false, error: 'Invalid ticket' })
  }

  const item = await db.query.orderItems.findFirst({
    where: eq(orderItems.ticketCode, result.ticketCode),
    with: {
      order: { with: { event: true, user: true } },
      zone: true,
      seat: true,
    },
  })

  if (!item) {
    return c.json({ valid: false, error: 'Ticket not found' })
  }

  if (item.status === 'used') {
    return c.json({ valid: false, error: 'Ticket already used' })
  }

  if (item.status !== 'active') {
    return c.json({ valid: false, error: 'Ticket is not active' })
  }

  // Mark as used
  await db.update(orderItems)
    .set({ status: 'used' })
    .where(eq(orderItems.id, item.id))

  return c.json({
    valid: true,
    ticket: {
      code: item.ticketCode,
      event: item.order.event.title,
      zone: item.zone.name,
      seat: item.seat ? `${item.seat.row}${item.seat.number}` : null,
      holder: `${item.order.user.firstName} ${item.order.user.lastName}`,
    },
  })
})

export default ticketsRouter
