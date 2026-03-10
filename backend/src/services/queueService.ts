import { db } from '../db'
import { queueSessions } from '../db/schema'
import { eq, and, sql } from 'drizzle-orm'

const ACTIVE_SESSION_LIMIT = 100
const SESSION_DURATION_MS = 10 * 60 * 1000 // 10 minutes

export async function joinQueue(eventId: string, userId: string) {
  // Check if user already in queue
  const existing = await db.query.queueSessions.findFirst({
    where: and(
      eq(queueSessions.eventId, eventId),
      eq(queueSessions.userId, userId),
      sql`${queueSessions.status} IN ('waiting', 'active')`
    ),
  })

  if (existing) {
    return existing
  }

  const [session] = await db.insert(queueSessions).values({
    eventId,
    userId,
    status: 'waiting',
  }).returning()

  // Try to activate if under limit
  await activateNextBatch(eventId)

  return session
}

export async function getQueueStatus(eventId: string, userId: string) {
  const session = await db.query.queueSessions.findFirst({
    where: and(
      eq(queueSessions.eventId, eventId),
      eq(queueSessions.userId, userId),
      sql`${queueSessions.status} IN ('waiting', 'active')`
    ),
  })

  if (!session) {
    return null
  }

  // Count people ahead
  const [result] = await db.execute(sql`
    SELECT COUNT(*) as ahead FROM queue_sessions
    WHERE event_id = ${eventId}
    AND status = 'waiting'
    AND queue_number < ${session.queueNumber}
  `)
  const ahead = Number((result as any).ahead) || 0

  return {
    ...session,
    position: ahead + 1,
    estimatedWait: Math.ceil(ahead / ACTIVE_SESSION_LIMIT) * 10,
  }
}

export async function leaveQueue(eventId: string, userId: string) {
  await db.update(queueSessions)
    .set({ status: 'expired' })
    .where(and(
      eq(queueSessions.eventId, eventId),
      eq(queueSessions.userId, userId),
      sql`${queueSessions.status} IN ('waiting', 'active')`
    ))
}

export async function activateNextBatch(eventId: string) {
  // Expire old active sessions
  await db.execute(sql`
    UPDATE queue_sessions
    SET status = 'expired'
    WHERE event_id = ${eventId}
    AND status = 'active'
    AND expires_at < NOW()
  `)

  // Count current active
  const [activeCount] = await db.execute(sql`
    SELECT COUNT(*) as count FROM queue_sessions
    WHERE event_id = ${eventId} AND status = 'active'
  `)
  const active = Number((activeCount as any).count) || 0
  const slotsAvailable = ACTIVE_SESSION_LIMIT - active

  if (slotsAvailable <= 0) return

  // Activate next batch
  await db.execute(sql`
    UPDATE queue_sessions
    SET status = 'active',
        activated_at = NOW(),
        expires_at = NOW() + INTERVAL '10 minutes'
    WHERE id IN (
      SELECT id FROM queue_sessions
      WHERE event_id = ${eventId} AND status = 'waiting'
      ORDER BY queue_number ASC
      LIMIT ${slotsAvailable}
    )
  `)
}

export async function completeQueueSession(eventId: string, userId: string) {
  await db.update(queueSessions)
    .set({ status: 'completed' })
    .where(and(
      eq(queueSessions.eventId, eventId),
      eq(queueSessions.userId, userId),
      eq(queueSessions.status, 'active')
    ))
}
