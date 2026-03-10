import { useState } from 'react'
import { useNavigate } from '@tanstack/react-router'
import { CountdownTimer } from '@/components/booking/CountdownTimer'
import { OrderSummary } from '@/components/booking/OrderSummary'
import { PaymentForm } from '@/components/booking/PaymentForm'
import { useCartStore } from '@/store/cartStore'
import { api } from '@/lib/api'

export function PaymentPage() {
  const navigate = useNavigate()
  const { orderId, orderNumber } = useCartStore()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const expiresAt = new Date(Date.now() + 15 * 60 * 1000).toISOString()

  if (!orderId) {
    return (
      <div className="text-center py-16 text-muted-foreground">
        ไม่พบคำสั่งซื้อ
      </div>
    )
  }

  const handlePayment = async (method: string) => {
    setLoading(true)
    setError('')
    try {
      // Initiate payment
      await api.initiatePayment({ orderId, method })

      // Simulate payment success (demo)
      await api.simulatePayment(orderId)

      navigate({ to: '/checkout/success' } as any)
    } catch (e: any) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">ชำระเงิน</h1>
        <CountdownTimer expiresAt={expiresAt} label="หมดเวลาชำระ" />
      </div>

      <p className="text-sm text-muted-foreground mb-6">
        หมายเลขคำสั่งซื้อ: <span className="font-mono font-semibold">{orderNumber}</span>
      </p>

      <div className="grid md:grid-cols-5 gap-6">
        <div className="md:col-span-3">
          <PaymentForm onSubmit={handlePayment} loading={loading} />
          {error && <p className="text-sm text-destructive mt-2">{error}</p>}
        </div>
        <div className="md:col-span-2">
          <OrderSummary />
        </div>
      </div>
    </div>
  )
}
