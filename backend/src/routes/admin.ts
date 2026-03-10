import { Hono } from 'hono'
import { z } from 'zod'
import { db } from '../db'
import { events, venues, orders, orderItems, ticketZones, categories } from '../db/schema'
import { eq, desc, sql, and } from 'drizzle-orm'
import { authMiddleware, adminMiddleware } from '../middleware/auth'
import type { Variables } from '../types'

const adminRouter = new Hono<{ Variables: Variables }>()

// All admin routes require auth + admin role
adminRouter.use('*', authMiddleware, adminMiddleware)

// --- Events CRUD ---

// List all events (including drafts)
adminRouter.get('/events', async (c) => {
  const allEvents = await db.query.events.findMany({
    with: { category: true, venue: true },
    orderBy: desc(events.createdAt),
  })
  return c.json(allEvents)
})

// Create event
const createEventSchema = z.object({
  title: z.string().min(1),
  titleEn: z.string().optional(),
  description: z.string().optional(),
  categoryId: z.string().uuid(),
  venueId: z.string().uuid(),
  startDate: z.string(),
  endDate: z.string().optional(),
  saleStartDate: z.string().optional(),
  saleEndDate: z.string().optional(),
  status: z.enum(['draft', 'published', 'on_sale', 'sold_out', 'cancelled', 'completed']).optional(),
})

adminRouter.post('/events', async (c) => {
  const user = c.get('user')
  const body = await c.req.json()
  const parsed = createEventSchema.safeParse(body)
  if (!parsed.success) {
    return c.json({ error: 'Invalid input', details: parsed.error.flatten() }, 400)
  }

  const [event] = await db.insert(events).values({
    ...parsed.data,
    organizerId: user.id,
    startDate: new Date(parsed.data.startDate),
    endDate: parsed.data.endDate ? new Date(parsed.data.endDate) : undefined,
    saleStartDate: parsed.data.saleStartDate ? new Date(parsed.data.saleStartDate) : undefined,
    saleEndDate: parsed.data.saleEndDate ? new Date(parsed.data.saleEndDate) : undefined,
    status: parsed.data.status || 'draft',
  }).returning()

  return c.json(event, 201)
})

// Update event
adminRouter.put('/events/:id', async (c) => {
  const id = c.req.param('id')
  const body = await c.req.json()

  const [event] = await db.update(events)
    .set({
      ...body,
      startDate: body.startDate ? new Date(body.startDate) : undefined,
      endDate: body.endDate ? new Date(body.endDate) : undefined,
      saleStartDate: body.saleStartDate ? new Date(body.saleStartDate) : undefined,
      saleEndDate: body.saleEndDate ? new Date(body.saleEndDate) : undefined,
    })
    .where(eq(events.id, id))
    .returning()

  if (!event) {
    return c.json({ error: 'Event not found' }, 404)
  }

  return c.json(event)
})

// Delete event
adminRouter.delete('/events/:id', async (c) => {
  const id = c.req.param('id')
  await db.delete(events).where(eq(events.id, id))
  return c.json({ message: 'Event deleted' })
})

// --- Zones for event ---
adminRouter.post('/events/:eventId/zones', async (c) => {
  const eventId = c.req.param('eventId')
  const body = await c.req.json()

  const [zone] = await db.insert(ticketZones).values({
    eventId,
    name: body.name,
    description: body.description,
    price: body.price.toString(),
    totalSeats: body.totalSeats,
    availableSeats: body.totalSeats,
    color: body.color,
    sortOrder: body.sortOrder || 0,
  }).returning()

  return c.json(zone, 201)
})

// --- Venues ---
adminRouter.get('/venues', async (c) => {
  const allVenues = await db.query.venues.findMany()
  return c.json(allVenues)
})

adminRouter.post('/venues', async (c) => {
  const body = await c.req.json()
  const [venue] = await db.insert(venues).values(body).returning()
  return c.json(venue, 201)
})

// --- Categories ---
adminRouter.get('/categories', async (c) => {
  const allCategories = await db.query.categories.findMany()
  return c.json(allCategories)
})

// --- Orders ---
adminRouter.get('/orders', async (c) => {
  const allOrders = await db.query.orders.findMany({
    with: {
      user: true,
      event: true,
      items: { with: { zone: true } },
    },
    orderBy: desc(orders.createdAt),
  })
  return c.json(allOrders)
})

// --- Reports ---
adminRouter.get('/reports/sales', async (c) => {
  const { eventId } = c.req.query()

  let salesData
  if (eventId) {
    salesData = await db.execute(sql`
      SELECT
        tz.name as zone_name,
        tz.total_seats,
        tz.available_seats,
        (tz.total_seats - tz.available_seats) as sold,
        tz.price,
        COALESCE(SUM(CASE WHEN o.status = 'paid' THEN oi.quantity * oi.unit_price ELSE 0 END), 0) as revenue
      FROM ticket_zones tz
      LEFT JOIN order_items oi ON oi.zone_id = tz.id
      LEFT JOIN orders o ON o.id = oi.order_id
      WHERE tz.event_id = ${eventId}
      GROUP BY tz.id, tz.name, tz.total_seats, tz.available_seats, tz.price
      ORDER BY tz.sort_order
    `)
  } else {
    salesData = await db.execute(sql`
      SELECT
        e.title as event_title,
        COUNT(DISTINCT CASE WHEN o.status = 'paid' THEN o.id END) as paid_orders,
        COALESCE(SUM(CASE WHEN o.status = 'paid' THEN o.total_amount ELSE 0 END), 0) as total_revenue
      FROM events e
      LEFT JOIN orders o ON o.event_id = e.id
      GROUP BY e.id, e.title
      ORDER BY total_revenue DESC
    `)
  }

  return c.json(salesData)
})

// --- Scan ticket ---
adminRouter.post('/tickets/scan', async (c) => {
  const { ticketCode } = await c.req.json() as { ticketCode: string }

  const item = await db.query.orderItems.findFirst({
    where: eq(orderItems.ticketCode, ticketCode),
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
    return c.json({ valid: false, error: 'Ticket already scanned' })
  }

  if (item.order.status !== 'paid') {
    return c.json({ valid: false, error: 'Order not paid' })
  }

  await db.update(orderItems)
    .set({ status: 'used' })
    .where(eq(orderItems.id, item.id))

  return c.json({
    valid: true,
    ticket: {
      code: item.ticketCode,
      event: item.order.event.title,
      zone: item.zone.name,
      seat: item.seat ? `${item.seat.row}${item.seat.number}` : 'General',
      holder: `${item.order.user.firstName} ${item.order.user.lastName}`,
    },
  })
})

export default adminRouter
