import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Users, Clock, Loader2 } from 'lucide-react'

interface QueueDisplayProps {
  queueNumber: number
  position: number
  status: 'waiting' | 'active' | 'expired' | 'completed'
  estimatedWait: number
}

export function QueueDisplay({ queueNumber, position, status, estimatedWait }: QueueDisplayProps) {
  const statusConfig = {
    waiting: { label: 'กำลังรอ', color: 'bg-yellow-500' },
    active: { label: 'ถึงคิวแล้ว!', color: 'bg-green-500' },
    expired: { label: 'หมดเวลา', color: 'bg-red-500' },
    completed: { label: 'เสร็จสิ้น', color: 'bg-blue-500' },
  }

  const config = statusConfig[status]

  return (
    <Card className="max-w-md mx-auto">
      <CardHeader className="text-center">
        <CardTitle className="text-lg">ระบบคิว</CardTitle>
      </CardHeader>
      <CardContent className="text-center space-y-6">
        <div>
          <p className="text-sm text-muted-foreground mb-1">หมายเลขคิวของคุณ</p>
          <div className="text-6xl font-bold text-primary">{queueNumber}</div>
        </div>

        <Badge className={`${config.color} text-white text-sm px-4 py-1`}>
          {config.label}
        </Badge>

        {status === 'waiting' && (
          <div className="space-y-4">
            <div className="flex items-center justify-center gap-2 text-muted-foreground">
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>กำลังรอคิว...</span>
            </div>
            <div className="grid grid-cols-2 gap-4 text-center">
              <div>
                <div className="flex items-center justify-center gap-1 text-muted-foreground text-sm">
                  <Users className="h-4 w-4" />
                  คนข้างหน้า
                </div>
                <p className="text-2xl font-bold">{position - 1}</p>
              </div>
              <div>
                <div className="flex items-center justify-center gap-1 text-muted-foreground text-sm">
                  <Clock className="h-4 w-4" />
                  เวลาโดยประมาณ
                </div>
                <p className="text-2xl font-bold">{estimatedWait} นาที</p>
              </div>
            </div>
          </div>
        )}

        {status === 'active' && (
          <div className="text-green-600 font-semibold">
            ถึงคิวของคุณแล้ว! กรุณาเลือกที่นั่งภายใน 10 นาที
          </div>
        )}
      </CardContent>
    </Card>
  )
}
