import { Link } from '@tanstack/react-router'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { formatDate, formatPrice } from '@/lib/utils'

interface OrderHistoryProps {
  orders: any[]
}

export function OrderHistory({ orders }: OrderHistoryProps) {
  const statusColors: Record<string, string> = {
    pending: 'bg-yellow-500',
    awaiting_payment: 'bg-orange-500',
    paid: 'bg-green-500',
    cancelled: 'bg-gray-500',
    refunded: 'bg-blue-500',
  }

  const statusText: Record<string, string> = {
    pending: 'รอดำเนินการ',
    awaiting_payment: 'รอชำระเงิน',
    paid: 'ชำระแล้ว',
    cancelled: 'ยกเลิก',
    refunded: 'คืนเงินแล้ว',
  }

  if (orders.length === 0) {
    return (
      <div className="text-center py-12 text-muted-foreground">
        <p>ยังไม่มีประวัติการสั่งซื้อ</p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {orders.map((order) => (
        <Card key={order.id}>
          <CardContent className="p-4">
            <div className="flex items-start justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-sm font-semibold">{order.orderNumber}</span>
                  <Badge className={`${statusColors[order.status]} text-white`}>
                    {statusText[order.status] || order.status}
                  </Badge>
                </div>
                <h4 className="font-medium mt-1">{order.event?.title}</h4>
                <p className="text-sm text-muted-foreground">{formatDate(order.createdAt)}</p>
                <p className="text-sm text-muted-foreground">
                  {order.items?.length} บัตร | {order.event?.venue?.name}
                </p>
              </div>
              <div className="text-right">
                <p className="font-bold text-primary">{formatPrice(Number(order.totalAmount))}</p>
                <Link
                  to={`/account/orders`}
                  className="text-xs text-primary hover:underline"
                >
                  ดูรายละเอียด
                </Link>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
