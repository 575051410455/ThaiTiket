import { Hono } from 'hono'
import { authMiddleware } from '../middleware/auth'
import { rateLimit } from '../middleware/rateLimit'
import { joinQueue, getQueueStatus, leaveQueue } from '../services/queueService'
import type { Variables } from '../types'

const queueRouter = new Hono<{ Variables: Variables }>()

// Join queue
queueRouter.post('/join/:eventId', authMiddleware, rateLimit(1, 60000), async (c) => {
  const eventId = c.req.param('eventId')
  const user = c.get('user')

  const session = await joinQueue(eventId, user.id)
  return c.json(session, 201)
})

// Get queue status
queueRouter.get('/status/:eventId', authMiddleware, async (c) => {
  const eventId = c.req.param('eventId')
  const user = c.get('user')

  const status = await getQueueStatus(eventId, user.id)
  if (!status) {
    return c.json({ error: 'Not in queue' }, 404)
  }

  return c.json(status)
})

// Leave queue
queueRouter.delete('/leave/:eventId', authMiddleware, async (c) => {
  const eventId = c.req.param('eventId')
  const user = c.get('user')

  await leaveQueue(eventId, user.id)
  return c.json({ message: 'Left queue' })
})

export default queueRouter
