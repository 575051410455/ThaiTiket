import { useEffect, useState } from 'react'
import { useParams, useNavigate } from '@tanstack/react-router'
import { Button } from '@/components/ui/button'
import { ZoneSelector } from '@/components/events/ZoneSelector'
import { CountdownTimer } from '@/components/booking/CountdownTimer'
import { useCartStore } from '@/store/cartStore'
import { api } from '@/lib/api'
import { formatPrice } from '@/lib/utils'

export function BookingPage() {
  const { eventId } = useParams({ strict: false }) as { eventId: string }
  const navigate = useNavigate()
  const { setEvent, addItem, items, getTotalAmount, getTotalTickets } = useCartStore()
  const [event, setEventData] = useState<any>(null)
  const [zones, setZones] = useState<any[]>([])
  const [selectedZone, setSelectedZone] = useState<string | null>(null)
  const [quantities, setQuantities] = useState<Record<string, number>>({})
  const [loading, setLoading] = useState(true)

  const expiresAt = new Date(Date.now() + 10 * 60 * 1000).toISOString()

  useEffect(() => {
    setEvent(eventId)
    Promise.all([
      api.getEvent(eventId),
      api.getEventZones(eventId),
    ]).then(([eventData, zonesData]) => {
      setEventData(eventData)
      setZones(zonesData as any[])
    }).finally(() => setLoading(false))
  }, [eventId])

  const handleQuantityChange = (zoneId: string, qty: number) => {
    setQuantities(prev => ({ ...prev, [zoneId]: qty }))
    if (qty > 0) {
      const zone = zones.find(z => z.id === zoneId)
      if (zone) {
        addItem({
          zoneId,
          zoneName: zone.name,
          price: Number(zone.price),
          quantity: qty,
          color: zone.color,
        })
      }
    }
  }

  const handleContinue = () => {
    // Add items to cart from quantities
    Object.entries(quantities).forEach(([zoneId, qty]) => {
      if (qty > 0) {
        const zone = zones.find(z => z.id === zoneId)
        if (zone) {
          addItem({
            zoneId,
            zoneName: zone.name,
            price: Number(zone.price),
            quantity: qty,
            color: zone.color,
          })
        }
      }
    })
    navigate({ to: '/checkout' } as any)
  }

  const totalTickets = Object.values(quantities).reduce((sum, q) => sum + q, 0)
  const totalAmount = zones.reduce((sum, zone) => {
    return sum + (quantities[zone.id] || 0) * Number(zone.price)
  }, 0)

  if (loading) {
    return <div className="text-center py-16">กำลังโหลด...</div>
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      {/* Timer */}
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">เลือกที่นั่ง</h1>
        <CountdownTimer expiresAt={expiresAt} />
      </div>

      {event && (
        <div className="mb-6 p-4 bg-muted rounded-lg">
          <h2 className="font-semibold">{event.title}</h2>
          <p className="text-sm text-muted-foreground">{event.venue?.name}</p>
        </div>
      )}

      {/* Zone Selector */}
      <div className="mb-8">
        <h3 className="font-semibold mb-3">เลือกโซนและจำนวนบัตร (สูงสุด 4 ใบ/ออเดอร์)</h3>
        <ZoneSelector
          zones={zones}
          selectedZone={selectedZone}
          quantities={quantities}
          onSelectZone={setSelectedZone}
          onQuantityChange={handleQuantityChange}
        />
      </div>

      {/* Summary */}
      {totalTickets > 0 && (
        <div className="sticky bottom-0 bg-white border-t p-4 -mx-4 flex items-center justify-between">
          <div>
            <p className="text-sm text-muted-foreground">{totalTickets} บัตร</p>
            <p className="text-lg font-bold text-primary">{formatPrice(totalAmount)}</p>
          </div>
          <Button size="lg" onClick={handleContinue} disabled={totalTickets > 4}>
            {totalTickets > 4 ? 'เกิน 4 ใบ' : 'ดำเนินการต่อ'}
          </Button>
        </div>
      )}
    </div>
  )
}
