import { useEffect } from 'react'
import { useParams, useNavigate } from '@tanstack/react-router'
import { Button } from '@/components/ui/button'
import { QueueDisplay } from '@/components/booking/QueueDisplay'
import { useQueue } from '@/hooks/useQueue'
import { useAuthStore } from '@/store/authStore'

export function QueuePage() {
  const { eventId } = useParams({ strict: false }) as { eventId: string }
  const navigate = useNavigate()
  const { isAuthenticated } = useAuthStore()
  const { status, isLoading, error, joinQueue, leaveQueue, fetchStatus } = useQueue(eventId)

  useEffect(() => {
    if (!isAuthenticated) {
      navigate({ to: '/' } as any)
      return
    }
    fetchStatus()
  }, [isAuthenticated])

  // Auto-redirect when queue is active
  useEffect(() => {
    if (status?.status === 'active') {
      const timer = setTimeout(() => {
        navigate({ to: `/events/${eventId}/booking` } as any)
      }, 2000)
      return () => clearTimeout(timer)
    }
  }, [status?.status])

  return (
    <div className="max-w-lg mx-auto px-4 py-16">
      <h1 className="text-2xl font-bold text-center mb-8">ระบบคิว</h1>

      {error && (
        <div className="text-center text-destructive mb-4">{error}</div>
      )}

      {!status ? (
        <div className="text-center space-y-4">
          <p className="text-muted-foreground">คุณยังไม่ได้เข้าคิว กดปุ่มด้านล่างเพื่อรับคิว</p>
          <Button size="lg" onClick={joinQueue} disabled={isLoading}>
            {isLoading ? 'กำลังรับคิว...' : 'รับคิว'}
          </Button>
        </div>
      ) : (
        <div className="space-y-6">
          <QueueDisplay
            queueNumber={status.queueNumber}
            position={status.position}
            status={status.status}
            estimatedWait={status.estimatedWait}
          />

          {status.status === 'active' && (
            <div className="text-center">
              <Button
                size="lg"
                onClick={() => navigate({ to: `/events/${eventId}/booking` } as any)}
              >
                เลือกที่นั่ง
              </Button>
            </div>
          )}

          {status.status === 'waiting' && (
            <div className="text-center">
              <Button variant="outline" onClick={leaveQueue}>
                ออกจากคิว
              </Button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
