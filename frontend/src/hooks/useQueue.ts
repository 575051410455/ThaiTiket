import { useState, useEffect } from 'react'
import { api } from '@/lib/api'

interface QueueStatus {
  id: string
  queueNumber: number
  status: 'waiting' | 'active' | 'expired' | 'completed'
  position: number
  estimatedWait: number
  expiresAt?: string
}

export function useQueue(eventId: string) {
  const [status, setStatus] = useState<QueueStatus | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchStatus = async () => {
    try {
      const data = await api.getQueueStatus(eventId) as QueueStatus
      setStatus(data)
      setError(null)
    } catch (e: any) {
      if (e.message?.includes('Not in queue')) {
        setStatus(null)
      } else {
        setError(e.message)
      }
    }
  }

  const joinQueue = async () => {
    setIsLoading(true)
    try {
      await api.joinQueue(eventId)
      await fetchStatus()
    } catch (e: any) {
      setError(e.message)
    } finally {
      setIsLoading(false)
    }
  }

  const leaveQueue = async () => {
    try {
      await api.leaveQueue(eventId)
      setStatus(null)
    } catch (e: any) {
      setError(e.message)
    }
  }

  // Poll every 5 seconds when waiting
  useEffect(() => {
    if (!status || status.status !== 'waiting') return

    const interval = setInterval(fetchStatus, 5000)
    return () => clearInterval(interval)
  }, [status?.status])

  return { status, isLoading, error, joinQueue, leaveQueue, fetchStatus }
}
