interface SeatLock {
  userId: string
  expiresAt: Date
}

const seatLocks = new Map<string, SeatLock>()

export function lockSeat(seatId: string, userId: string, durationMs: number = 10 * 60 * 1000): boolean {
  cleanExpired()
  const existing = seatLocks.get(seatId)
  if (existing && existing.expiresAt > new Date()) {
    return existing.userId === userId
  }
  seatLocks.set(seatId, { userId, expiresAt: new Date(Date.now() + durationMs) })
  return true
}

export function unlockSeat(seatId: string, userId: string): boolean {
  const lock = seatLocks.get(seatId)
  if (lock && lock.userId === userId) {
    seatLocks.delete(seatId)
    return true
  }
  return false
}

export function isSeatLocked(seatId: string): boolean {
  cleanExpired()
  const lock = seatLocks.get(seatId)
  return !!lock && lock.expiresAt > new Date()
}

export function getSeatLockOwner(seatId: string): string | null {
  cleanExpired()
  const lock = seatLocks.get(seatId)
  if (lock && lock.expiresAt > new Date()) {
    return lock.userId
  }
  return null
}

export function unlockUserSeats(userId: string): void {
  for (const [seatId, lock] of seatLocks) {
    if (lock.userId === userId) {
      seatLocks.delete(seatId)
    }
  }
}

function cleanExpired() {
  const now = new Date()
  for (const [seatId, lock] of seatLocks) {
    if (lock.expiresAt <= now) {
      seatLocks.delete(seatId)
    }
  }
}
