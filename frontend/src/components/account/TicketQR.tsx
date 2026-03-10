import { useState, useEffect } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { api } from '@/lib/api'
import { formatDate } from '@/lib/utils'

interface TicketQRProps {
  ticket: any
}

export function TicketQR({ ticket }: TicketQRProps) {
  const [qrImage, setQrImage] = useState<string | null>(null)

  useEffect(() => {
    if (ticket.ticketCode) {
      api.getTicketQR(ticket.ticketCode).then((data: any) => {
        setQrImage(data.qrCode)
      }).catch(() => {})
    }
  }, [ticket.ticketCode])

  const statusColors: Record<string, string> = {
    active: 'bg-green-500',
    used: 'bg-gray-500',
    cancelled: 'bg-red-500',
  }

  const statusText: Record<string, string> = {
    active: 'ใช้งานได้',
    used: 'ใช้แล้ว',
    cancelled: 'ยกเลิก',
  }

  return (
    <Card className="overflow-hidden">
      <CardContent className="p-4">
        <div className="flex gap-4">
          <div className="flex-shrink-0">
            {qrImage ? (
              <img src={qrImage} alt="QR Code" className="w-24 h-24 rounded" />
            ) : (
              <div className="w-24 h-24 bg-gray-100 rounded flex items-center justify-center text-xs text-muted-foreground">
                QR Code
              </div>
            )}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between">
              <h3 className="font-semibold text-sm truncate">{ticket.event?.title}</h3>
              <Badge className={`${statusColors[ticket.status]} text-white ml-2 flex-shrink-0`}>
                {statusText[ticket.status] || ticket.status}
              </Badge>
            </div>
            <p className="text-xs text-muted-foreground mt-1">{ticket.zone?.name}</p>
            {ticket.seat && (
              <p className="text-xs text-muted-foreground">ที่นั่ง: {ticket.seat.row}{ticket.seat.number}</p>
            )}
            <p className="text-xs text-muted-foreground mt-1">{formatDate(ticket.event?.startDate)}</p>
            <p className="text-xs font-mono text-muted-foreground mt-1">{ticket.ticketCode}</p>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
