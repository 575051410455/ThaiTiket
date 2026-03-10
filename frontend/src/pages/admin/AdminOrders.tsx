import { useEffect, useState } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { api } from '@/lib/api'
import { formatDate, formatPrice } from '@/lib/utils'

export function AdminOrders() {
  const [orders, setOrders] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.admin.getOrders().then((data) => {
      setOrders(data as any[])
    }).catch(console.error).finally(() => setLoading(false))
  }, [])

  const statusColors: Record<string, string> = {
    pending: 'bg-yellow-500', awaiting_payment: 'bg-orange-500',
    paid: 'bg-green-500', cancelled: 'bg-gray-500', refunded: 'bg-blue-500',
  }

  if (loading) return <div className="text-center py-16">กำลังโหลด...</div>

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-6">จัดการออเดอร์ ({orders.length})</h1>

      <div className="space-y-3">
        {orders.map(order => (
          <Card key={order.id}>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-mono text-sm font-bold">{order.orderNumber}</span>
                    <Badge className={`${statusColors[order.status]} text-white text-xs`}>{order.status}</Badge>
                  </div>
                  <p className="text-sm">{order.event?.title}</p>
                  <p className="text-xs text-muted-foreground">
                    {order.user?.firstName} {order.user?.lastName} | {order.user?.email}
                  </p>
                  <p className="text-xs text-muted-foreground">{formatDate(order.createdAt)}</p>
                </div>
                <div className="text-right">
                  <p className="font-bold">{formatPrice(Number(order.totalAmount))}</p>
                  <p className="text-xs text-muted-foreground">{order.items?.length} บัตร</p>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}

        {orders.length === 0 && (
          <div className="text-center py-12 text-muted-foreground">ไม่มีออเดอร์</div>
        )}
      </div>
    </div>
  )
}
