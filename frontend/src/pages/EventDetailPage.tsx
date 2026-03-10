import { useEffect, useState } from 'react'
import { useParams, useNavigate } from '@tanstack/react-router'
import { Calendar, MapPin, Clock, Users } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { Skeleton } from '@/components/ui/skeleton'
import { api } from '@/lib/api'
import { useAuthStore } from '@/store/authStore'
import { formatDate, formatDateTime, formatPrice } from '@/lib/utils'

export function EventDetailPage() {
  const { eventId } = useParams({ strict: false }) as { eventId: string }
  const navigate = useNavigate()
  const { isAuthenticated } = useAuthStore()
  const [event, setEvent] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.getEvent(eventId).then((data) => {
      setEvent(data)
    }).catch(console.error).finally(() => setLoading(false))
  }, [eventId])

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-8 space-y-6">
        <Skeleton className="h-[300px] rounded-xl" />
        <Skeleton className="h-8 w-2/3" />
        <Skeleton className="h-4 w-1/3" />
      </div>
    )
  }

  if (!event) {
    return <div className="text-center py-16 text-muted-foreground">ไม่พบอีเวนต์</div>
  }

  const statusColors: Record<string, string> = {
    on_sale: 'bg-green-500',
    published: 'bg-blue-500',
    sold_out: 'bg-red-500',
  }
  const statusText: Record<string, string> = {
    on_sale: 'เปิดขาย',
    published: 'เร็วๆ นี้',
    sold_out: 'บัตรหมด',
  }

  const canBuy = event.status === 'on_sale'

  const handleBuy = () => {
    if (!isAuthenticated) {
      return // Auth modal will show from Navbar
    }
    navigate({ to: `/events/${eventId}/queue` } as any)
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      {/* Banner */}
      <div className="rounded-xl overflow-hidden h-[250px] md:h-[350px] bg-gradient-to-r from-purple-600 to-blue-600 flex items-center justify-center text-white mb-8">
        <div className="text-center">
          <h1 className="text-3xl md:text-4xl font-bold">{event.title}</h1>
          {event.titleEn && <p className="text-lg opacity-80 mt-2">{event.titleEn}</p>}
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-8">
        {/* Main Info */}
        <div className="md:col-span-2 space-y-6">
          <div>
            <div className="flex items-center gap-3 mb-4">
              <Badge className={`${statusColors[event.status]} text-white`}>
                {statusText[event.status] || event.status}
              </Badge>
              {event.category && <Badge variant="outline">{event.category.name}</Badge>}
            </div>
            <h1 className="text-2xl font-bold mb-2">{event.title}</h1>
          </div>

          <div className="space-y-3">
            <div className="flex items-center gap-3 text-muted-foreground">
              <Calendar className="h-5 w-5" />
              <span>{formatDateTime(event.startDate)}</span>
            </div>
            {event.venue && (
              <div className="flex items-center gap-3 text-muted-foreground">
                <MapPin className="h-5 w-5" />
                <span>{event.venue.name}, {event.venue.province}</span>
              </div>
            )}
            {event.saleStartDate && (
              <div className="flex items-center gap-3 text-muted-foreground">
                <Clock className="h-5 w-5" />
                <span>เปิดขาย: {formatDateTime(event.saleStartDate)}</span>
              </div>
            )}
          </div>

          <Separator />

          <div>
            <h2 className="text-lg font-semibold mb-3">รายละเอียด</h2>
            <p className="text-muted-foreground whitespace-pre-line">{event.description}</p>
          </div>
        </div>

        {/* Sidebar: Zones & Buy */}
        <div className="space-y-4">
          <Card>
            <CardContent className="p-4">
              <h3 className="font-semibold mb-4">โซนที่นั่ง & ราคา</h3>
              <div className="space-y-3">
                {event.zones?.map((zone: any) => (
                  <div key={zone.id} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full" style={{ backgroundColor: zone.color || '#ccc' }} />
                      <span className="text-sm">{zone.name}</span>
                    </div>
                    <div className="text-right">
                      <span className="font-semibold text-sm">{formatPrice(Number(zone.price))}</span>
                      <p className="text-xs text-muted-foreground">
                        เหลือ {zone.availableSeats}/{zone.totalSeats}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              <Separator className="my-4" />

              <Button
                className="w-full"
                size="lg"
                disabled={!canBuy}
                onClick={handleBuy}
              >
                {canBuy ? 'ซื้อบัตร' : statusText[event.status] || 'ไม่สามารถซื้อได้'}
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
