import { Hono } from 'hono'
import { db } from '../db'
import { events, ticketZones, seats, categories, venues } from '../db/schema'
import { eq, sql, and, ilike, gte, lte, desc, asc } from 'drizzle-orm'

const eventsRouter = new Hono()

// List events with filters
eventsRouter.get('/', async (c) => {
  const { category, province, minPrice, maxPrice, search, sort, page = '1', limit = '12' } = c.req.query()
  const offset = (Number(page) - 1) * Number(limit)

  let query = db.select().from(events)
    .leftJoin(categories, eq(events.categoryId, categories.id))
    .leftJoin(venues, eq(events.venueId, venues.id))
    .where(sql`${events.status} IN ('published', 'on_sale', 'sold_out')`)
    .$dynamic()

  if (category) {
    query = query.where(eq(categories.slug, category))
  }
  if (province) {
    query = query.where(eq(venues.province, province))
  }
  if (search) {
    query = query.where(
      sql`(${events.title} ILIKE ${'%' + search + '%'} OR ${events.titleEn} ILIKE ${'%' + search + '%'})`
    )
  }

  if (sort === 'date') {
    query = query.orderBy(asc(events.startDate))
  } else if (sort === 'price') {
    query = query.orderBy(asc(events.startDate))
  } else {
    query = query.orderBy(desc(events.createdAt))
  }

  const results = await query.limit(Number(limit)).offset(offset)

  // Get total count
  const [countResult] = await db.execute(sql`
    SELECT COUNT(*) as total FROM events WHERE status IN ('published', 'on_sale', 'sold_out')
  `)

  // Get min price per event
  const eventList = await Promise.all(results.map(async (r) => {
    const zones = await db.query.ticketZones.findMany({
      where: eq(ticketZones.eventId, r.events.id),
      orderBy: asc(ticketZones.sortOrder),
    })
    const minZonePrice = zones.length > 0 ? Math.min(...zones.map(z => Number(z.price))) : 0
    const maxZonePrice = zones.length > 0 ? Math.max(...zones.map(z => Number(z.price))) : 0

    return {
      ...r.events,
      category: r.categories,
      venue: r.venues,
      priceRange: { min: minZonePrice, max: maxZonePrice },
      totalAvailable: zones.reduce((sum, z) => sum + z.availableSeats, 0),
    }
  }))

  return c.json({
    events: eventList,
    total: Number((countResult as any).total),
    page: Number(page),
    totalPages: Math.ceil(Number((countResult as any).total) / Number(limit)),
  })
})

// Get event detail
eventsRouter.get('/:id', async (c) => {
  const id = c.req.param('id')
  const event = await db.query.events.findFirst({
    where: eq(events.id, id),
    with: {
      category: true,
      venue: true,
      zones: {
        orderBy: asc(ticketZones.sortOrder),
      },
    },
  })

  if (!event) {
    return c.json({ error: 'Event not found' }, 404)
  }

  return c.json(event)
})

// Get zones for event
eventsRouter.get('/:id/zones', async (c) => {
  const id = c.req.param('id')
  const zones = await db.query.ticketZones.findMany({
    where: eq(ticketZones.eventId, id),
    orderBy: asc(ticketZones.sortOrder),
  })
  return c.json(zones)
})

// Get seats for a zone
eventsRouter.get('/:id/seats/:zoneId', async (c) => {
  const zoneId = c.req.param('zoneId')
  const zoneSeats = await db.query.seats.findMany({
    where: eq(seats.zoneId, zoneId),
  })
  return c.json(zoneSeats)
})

export default eventsRouter
