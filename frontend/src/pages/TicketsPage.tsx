import { useEffect, useState } from 'react'
import { TicketQR } from '@/components/account/TicketQR'
import { api } from '@/lib/api'
import { Ticket } from 'lucide-react'

export function TicketsPage() {
  const [tickets, setTickets] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.getTickets().then((data) => {
      setTickets(data as any[])
    }).catch(console.error).finally(() => setLoading(false))
  }, [])

  if (loading) {
    return <div className="text-center py-16">กำลังโหลด...</div>
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-6">บัตรของฉัน</h1>

      {tickets.length === 0 ? (
        <div className="text-center py-16 text-muted-foreground">
          <Ticket className="h-12 w-12 mx-auto mb-4 opacity-50" />
          <p>ยังไม่มีบัตร</p>
        </div>
      ) : (
        <div className="space-y-4">
          {tickets.map((ticket, i) => (
            <TicketQR key={i} ticket={ticket} />
          ))}
        </div>
      )}
    </div>
  )
}
