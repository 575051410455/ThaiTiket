import { useEffect, useState } from 'react'
import { Link } from '@tanstack/react-router'
import { CheckCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { useCartStore } from '@/store/cartStore'
import { api } from '@/lib/api'
import { formatPrice } from '@/lib/utils'

export function SuccessPage() {
  const { orderNumber, clear } = useCartStore()
  const [order, setOrder] = useState<any>(null)

  useEffect(() => {
    if (orderNumber) {
      api.getOrder(orderNumber).then((data) => {
        setOrder(data)
      }).catch(console.error)
    }
  }, [orderNumber])

  return (
    <div className="max-w-lg mx-auto px-4 py-16 text-center">
      <div className="mb-6">
        <CheckCircle className="h-20 w-20 text-green-500 mx-auto" />
      </div>
      <h1 className="text-2xl font-bold mb-2">สั่งซื้อสำเร็จ!</h1>
      <p className="text-muted-foreground mb-8">ขอบคุณสำหรับการสั่งซื้อ</p>

      {order && (
        <Card className="text-left mb-8">
          <CardContent className="p-6 space-y-3">
            <div className="flex justify-between">
              <span className="text-muted-foreground">หมายเลขคำสั่งซื้อ</span>
              <span className="font-mono font-bold">{order.orderNumber}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">อีเวนต์</span>
              <span className="font-semibold">{order.event?.title}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">จำนวนบัตร</span>
              <span>{order.items?.length} ใบ</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">ยอดรวม</span>
              <span className="font-bold text-primary">{formatPrice(Number(order.totalAmount))}</span>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="space-y-3">
        <Link to="/account/tickets" onClick={() => clear()}>
          <Button size="lg" className="w-full">ดูบัตรของฉัน</Button>
        </Link>
        <Link to="/" onClick={() => clear()}>
          <Button variant="outline" size="lg" className="w-full">กลับหน้าแรก</Button>
        </Link>
      </div>
    </div>
  )
}
