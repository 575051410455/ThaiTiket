import { useTimer } from '@/hooks/useTimer'
import { Clock } from 'lucide-react'

interface CountdownTimerProps {
  expiresAt: Date | string
  label?: string
  onExpired?: () => void
}

export function CountdownTimer({ expiresAt, label = 'เหลือเวลา', onExpired }: CountdownTimerProps) {
  const { formatted, isExpired, timeLeft } = useTimer(expiresAt)

  if (isExpired) {
    onExpired?.()
    return (
      <div className="flex items-center gap-2 text-destructive font-semibold">
        <Clock className="h-4 w-4" />
        หมดเวลา
      </div>
    )
  }

  const isUrgent = timeLeft < 120

  return (
    <div className={`flex items-center gap-2 font-semibold ${isUrgent ? 'text-destructive animate-pulse' : 'text-orange-500'}`}>
      <Clock className="h-4 w-4" />
      <span>{label}: {formatted}</span>
    </div>
  )
}
