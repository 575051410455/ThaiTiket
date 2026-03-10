import { pgTable, uuid, varchar, text, timestamp, integer, decimal, pgEnum, jsonb, serial, boolean } from 'drizzle-orm/pg-core'
import { relations } from 'drizzle-orm'

// Enums
export const userRoleEnum = pgEnum('user_role', ['customer', 'organizer', 'admin'])
export const eventStatusEnum = pgEnum('event_status', ['draft', 'published', 'on_sale', 'sold_out', 'cancelled', 'completed'])
export const seatStatusEnum = pgEnum('seat_status', ['available', 'reserved', 'sold', 'blocked'])
export const queueStatusEnum = pgEnum('queue_status', ['waiting', 'active', 'expired', 'completed'])
export const orderStatusEnum = pgEnum('order_status', ['pending', 'awaiting_payment', 'paid', 'cancelled', 'refunded'])
export const paymentMethodEnum = pgEnum('payment_method', ['credit_card', 'promptpay', 'truemoney', 'shopee_pay', 'counter'])
export const orderItemStatusEnum = pgEnum('order_item_status', ['active', 'used', 'cancelled', 'refunded'])
export const paymentStatusEnum = pgEnum('payment_status', ['pending', 'success', 'failed', 'refunded'])
export const pointTypeEnum = pgEnum('point_type', ['earned', 'redeemed', 'expired'])

// Users
export const users = pgTable('users', {
  id: uuid('id').defaultRandom().primaryKey(),
  email: varchar('email', { length: 255 }).notNull().unique(),
  password: varchar('password', { length: 255 }).notNull(),
  firstName: varchar('first_name', { length: 100 }).notNull(),
  lastName: varchar('last_name', { length: 100 }).notNull(),
  phone: varchar('phone', { length: 20 }),
  nationalId: varchar('national_id', { length: 20 }),
  role: userRoleEnum('role').default('customer').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
})

// Categories
export const categories = pgTable('categories', {
  id: uuid('id').defaultRandom().primaryKey(),
  name: varchar('name', { length: 100 }).notNull(),
  slug: varchar('slug', { length: 100 }).notNull().unique(),
  icon: varchar('icon', { length: 50 }),
})

// Venues
export const venues = pgTable('venues', {
  id: uuid('id').defaultRandom().primaryKey(),
  name: varchar('name', { length: 255 }).notNull(),
  address: text('address'),
  city: varchar('city', { length: 100 }),
  province: varchar('province', { length: 100 }),
  capacity: integer('capacity'),
  mapUrl: varchar('map_url', { length: 500 }),
  imageUrl: varchar('image_url', { length: 500 }),
})

// Events
export const events = pgTable('events', {
  id: uuid('id').defaultRandom().primaryKey(),
  title: varchar('title', { length: 255 }).notNull(),
  titleEn: varchar('title_en', { length: 255 }),
  description: text('description'),
  categoryId: uuid('category_id').references(() => categories.id),
  venueId: uuid('venue_id').references(() => venues.id),
  organizerId: uuid('organizer_id').references(() => users.id),
  posterUrl: varchar('poster_url', { length: 500 }),
  bannerUrl: varchar('banner_url', { length: 500 }),
  status: eventStatusEnum('status').default('draft').notNull(),
  startDate: timestamp('start_date').notNull(),
  endDate: timestamp('end_date'),
  saleStartDate: timestamp('sale_start_date'),
  saleEndDate: timestamp('sale_end_date'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
})

// Ticket Zones
export const ticketZones = pgTable('ticket_zones', {
  id: uuid('id').defaultRandom().primaryKey(),
  eventId: uuid('event_id').references(() => events.id).notNull(),
  name: varchar('name', { length: 100 }).notNull(),
  description: text('description'),
  price: decimal('price', { precision: 10, scale: 2 }).notNull(),
  totalSeats: integer('total_seats').notNull(),
  availableSeats: integer('available_seats').notNull(),
  color: varchar('color', { length: 7 }),
  sortOrder: integer('sort_order').default(0),
})

// Seats
export const seats = pgTable('seats', {
  id: uuid('id').defaultRandom().primaryKey(),
  zoneId: uuid('zone_id').references(() => ticketZones.id).notNull(),
  row: varchar('row', { length: 10 }).notNull(),
  number: integer('number').notNull(),
  status: seatStatusEnum('status').default('available').notNull(),
})

// Queue Sessions
export const queueSessions = pgTable('queue_sessions', {
  id: uuid('id').defaultRandom().primaryKey(),
  eventId: uuid('event_id').references(() => events.id).notNull(),
  userId: uuid('user_id').references(() => users.id).notNull(),
  queueNumber: serial('queue_number'),
  status: queueStatusEnum('status').default('waiting').notNull(),
  activatedAt: timestamp('activated_at'),
  expiresAt: timestamp('expires_at'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
})

// Orders
export const orders = pgTable('orders', {
  id: uuid('id').defaultRandom().primaryKey(),
  orderNumber: varchar('order_number', { length: 20 }).notNull().unique(),
  userId: uuid('user_id').references(() => users.id).notNull(),
  eventId: uuid('event_id').references(() => events.id).notNull(),
  totalAmount: decimal('total_amount', { precision: 10, scale: 2 }).notNull(),
  serviceFee: decimal('service_fee', { precision: 10, scale: 2 }).default('0'),
  status: orderStatusEnum('status').default('pending').notNull(),
  paymentMethod: paymentMethodEnum('payment_method'),
  paymentRef: varchar('payment_ref', { length: 255 }),
  expiresAt: timestamp('expires_at'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
})

// Order Items
export const orderItems = pgTable('order_items', {
  id: uuid('id').defaultRandom().primaryKey(),
  orderId: uuid('order_id').references(() => orders.id).notNull(),
  zoneId: uuid('zone_id').references(() => ticketZones.id).notNull(),
  seatId: uuid('seat_id').references(() => seats.id),
  quantity: integer('quantity').notNull(),
  unitPrice: decimal('unit_price', { precision: 10, scale: 2 }).notNull(),
  ticketCode: varchar('ticket_code', { length: 50 }).unique(),
  status: orderItemStatusEnum('status').default('active').notNull(),
})

// Payments
export const payments = pgTable('payments', {
  id: uuid('id').defaultRandom().primaryKey(),
  orderId: uuid('order_id').references(() => orders.id).notNull(),
  amount: decimal('amount', { precision: 10, scale: 2 }).notNull(),
  method: varchar('method', { length: 50 }).notNull(),
  status: paymentStatusEnum('status').default('pending').notNull(),
  transactionId: varchar('transaction_id', { length: 255 }),
  paidAt: timestamp('paid_at'),
  metadata: jsonb('metadata'),
})

// TTM Points
export const ttmPoints = pgTable('ttm_points', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: uuid('user_id').references(() => users.id).notNull(),
  orderId: uuid('order_id').references(() => orders.id),
  points: integer('points').notNull(),
  type: pointTypeEnum('type').notNull(),
  description: varchar('description', { length: 255 }),
  createdAt: timestamp('created_at').defaultNow().notNull(),
})

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  events: many(events),
  orders: many(orders),
  queueSessions: many(queueSessions),
  points: many(ttmPoints),
}))

export const categoriesRelations = relations(categories, ({ many }) => ({
  events: many(events),
}))

export const venuesRelations = relations(venues, ({ many }) => ({
  events: many(events),
}))

export const eventsRelations = relations(events, ({ one, many }) => ({
  category: one(categories, { fields: [events.categoryId], references: [categories.id] }),
  venue: one(venues, { fields: [events.venueId], references: [venues.id] }),
  organizer: one(users, { fields: [events.organizerId], references: [users.id] }),
  zones: many(ticketZones),
  orders: many(orders),
  queueSessions: many(queueSessions),
}))

export const ticketZonesRelations = relations(ticketZones, ({ one, many }) => ({
  event: one(events, { fields: [ticketZones.eventId], references: [events.id] }),
  seats: many(seats),
  orderItems: many(orderItems),
}))

export const seatsRelations = relations(seats, ({ one }) => ({
  zone: one(ticketZones, { fields: [seats.zoneId], references: [ticketZones.id] }),
}))

export const queueSessionsRelations = relations(queueSessions, ({ one }) => ({
  event: one(events, { fields: [queueSessions.eventId], references: [events.id] }),
  user: one(users, { fields: [queueSessions.userId], references: [users.id] }),
}))

export const ordersRelations = relations(orders, ({ one, many }) => ({
  user: one(users, { fields: [orders.userId], references: [users.id] }),
  event: one(events, { fields: [orders.eventId], references: [events.id] }),
  items: many(orderItems),
  payments: many(payments),
}))

export const orderItemsRelations = relations(orderItems, ({ one }) => ({
  order: one(orders, { fields: [orderItems.orderId], references: [orders.id] }),
  zone: one(ticketZones, { fields: [orderItems.zoneId], references: [ticketZones.id] }),
  seat: one(seats, { fields: [orderItems.seatId], references: [seats.id] }),
}))

export const paymentsRelations = relations(payments, ({ one }) => ({
  order: one(orders, { fields: [payments.orderId], references: [orders.id] }),
}))

export const ttmPointsRelations = relations(ttmPoints, ({ one }) => ({
  user: one(users, { fields: [ttmPoints.userId], references: [users.id] }),
  order: one(orders, { fields: [ttmPoints.orderId], references: [orders.id] }),
}))
