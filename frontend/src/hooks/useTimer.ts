import { useState, useEffect, useCallback } from 'react'

export function useTimer(expiresAt: Date | string | null) {
  const [timeLeft, setTimeLeft] = useState(0)
  const [isExpired, setIsExpired] = useState(false)

  useEffect(() => {
    if (!expiresAt) return

    const target = new Date(expiresAt).getTime()

    const update = () => {
      const now = Date.now()
      const diff = Math.max(0, Math.floor((target - now) / 1000))
      setTimeLeft(diff)
      if (diff === 0) {
        setIsExpired(true)
      }
    }

    update()
    const interval = setInterval(update, 1000)
    return () => clearInterval(interval)
  }, [expiresAt])

  const minutes = Math.floor(timeLeft / 60)
  const seconds = timeLeft % 60

  const formatted = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`

  return { timeLeft, minutes, seconds, formatted, isExpired }
}
