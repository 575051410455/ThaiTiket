import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { formatPrice } from '@/lib/utils'
import { Minus, Plus } from 'lucide-react'

interface Zone {
  id: string
  name: string
  description?: string
  price: string
  totalSeats: number
  availableSeats: number
  color?: string
}

interface ZoneSelectorProps {
  zones: Zone[]
  selectedZone: string | null
  quantities: Record<string, number>
  onSelectZone: (zoneId: string) => void
  onQuantityChange: (zoneId: string, qty: number) => void
}

export function ZoneSelector({ zones, selectedZone, quantities, onSelectZone, onQuantityChange }: ZoneSelectorProps) {
  return (
    <div className="space-y-3">
      {zones.map((zone) => {
        const isSelected = selectedZone === zone.id
        const qty = quantities[zone.id] || 0
        const isSoldOut = zone.availableSeats === 0

        return (
          <Card
            key={zone.id}
            className={`cursor-pointer transition-all ${
              isSelected ? 'ring-2 ring-primary' : 'hover:shadow-md'
            } ${isSoldOut ? 'opacity-50 cursor-not-allowed' : ''}`}
            onClick={() => !isSoldOut && onSelectZone(zone.id)}
          >
            <CardContent className="p-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div
                  className="w-4 h-4 rounded-full flex-shrink-0"
                  style={{ backgroundColor: zone.color || '#ccc' }}
                />
                <div>
                  <div className="font-semibold flex items-center gap-2">
                    {zone.name}
                    {isSoldOut && <Badge variant="destructive">หมด</Badge>}
                  </div>
                  {zone.description && (
                    <p className="text-sm text-muted-foreground">{zone.description}</p>
                  )}
                  <p className="text-sm text-muted-foreground">
                    เหลือ {zone.availableSeats.toLocaleString()} / {zone.totalSeats.toLocaleString()} ที่นั่ง
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <span className="font-bold text-primary">{formatPrice(Number(zone.price))}</span>

                {isSelected && !isSoldOut && (
                  <div className="flex items-center gap-2">
                    <Button
                      size="icon"
                      variant="outline"
                      className="h-8 w-8"
                      onClick={(e) => { e.stopPropagation(); onQuantityChange(zone.id, Math.max(0, qty - 1)) }}
                    >
                      <Minus className="h-3 w-3" />
                    </Button>
                    <span className="w-8 text-center font-semibold">{qty}</span>
                    <Button
                      size="icon"
                      variant="outline"
                      className="h-8 w-8"
                      onClick={(e) => { e.stopPropagation(); onQuantityChange(zone.id, Math.min(4, qty + 1)) }}
                    >
                      <Plus className="h-3 w-3" />
                    </Button>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        )
      })}
    </div>
  )
}
