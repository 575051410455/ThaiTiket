import { useState } from 'react'
import { useNavigate } from '@tanstack/react-router'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { OrderSummary } from '@/components/booking/OrderSummary'
import { useCartStore } from '@/store/cartStore'
import { api } from '@/lib/api'

export function CheckoutPage() {
  const navigate = useNavigate()
  const { eventId, items, setOrder } = useCartStore()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  if (!eventId || items.length === 0) {
    return (
      <div className="text-center py-16">
        <p className="text-muted-foreground mb-4">ไม่มีรายการในตะกร้า</p>
        <Button onClick={() => navigate({ to: '/events' } as any)}>ดูอีเวนต์</Button>
      </div>
    )
  }

  const handleConfirm = async () => {
    setLoading(true)
    setError('')
    try {
      const orderData = {
        eventId,
        items: items.map(item => ({
          zoneId: item.zoneId,
          quantity: item.quantity,
          seatIds: item.seatIds,
        })),
      }

      const result = await api.createOrder(orderData) as any
      setOrder(result.id, result.orderNumber)
      navigate({ to: '/checkout/payment' } as any)
    } catch (e: any) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-6">สรุปคำสั่งซื้อ</h1>

      <div className="grid md:grid-cols-5 gap-6">
        <div className="md:col-span-3">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">วิธีรับบัตร</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="p-4 border rounded-lg bg-primary/5 border-primary">
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded-full bg-primary" />
                  <span className="font-medium">E-Ticket (แนะนำ)</span>
                </div>
                <p className="text-sm text-muted-foreground mt-1 ml-6">
                  รับบัตร QR Code ผ่านอีเมลและในบัญชีของคุณ
                </p>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="md:col-span-2 space-y-4">
          <OrderSummary />
          {error && <p className="text-sm text-destructive">{error}</p>}
          <Button className="w-full" size="lg" onClick={handleConfirm} disabled={loading}>
            {loading ? 'กำลังสร้างคำสั่งซื้อ...' : 'ยืนยันและชำระเงิน'}
          </Button>
        </div>
      </div>
    </div>
  )
}
