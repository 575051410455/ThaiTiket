import { Link } from '@tanstack/react-router'
import { Calendar, MapPin } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { formatDate, formatPrice } from '@/lib/utils'

interface EventCardProps {
  event: any
}

export function EventCard({ event }: EventCardProps) {
  const statusColors: Record<string, string> = {
    on_sale: 'bg-green-500',
    published: 'bg-blue-500',
    sold_out: 'bg-red-500',
    cancelled: 'bg-gray-500',
  }

  const statusText: Record<string, string> = {
    on_sale: 'เปิดขาย',
    published: 'เร็วๆ นี้',
    sold_out: 'บัตรหมด',
    cancelled: 'ยกเลิก',
  }

  return (
    <Link to="/events/$eventId" params={{ eventId: event.id }} className="block group">
      <Card className="overflow-hidden hover:shadow-lg transition-shadow">
        <div className="aspect-[3/4] relative bg-gray-100 overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent z-10" />
          <div className="absolute inset-0 flex items-center justify-center text-muted-foreground">
            <div className="text-center p-4">
              <div className="text-4xl mb-2">🎪</div>
              <p className="text-xs">{event.title}</p>
            </div>
          </div>
          <Badge className={`absolute top-2 right-2 z-20 ${statusColors[event.status] || 'bg-gray-500'} text-white`}>
            {statusText[event.status] || event.status}
          </Badge>
        </div>
        <CardContent className="p-4">
          <h3 className="font-semibold text-sm line-clamp-2 mb-2 group-hover:text-primary transition">
            {event.title}
          </h3>
          <div className="space-y-1 text-xs text-muted-foreground">
            <div className="flex items-center gap-1">
              <Calendar className="h-3 w-3" />
              {formatDate(event.startDate)}
            </div>
            {event.venue && (
              <div className="flex items-center gap-1">
                <MapPin className="h-3 w-3" />
                {event.venue.name}
              </div>
            )}
          </div>
          {event.priceRange && (
            <div className="mt-2 text-sm font-semibold text-primary">
              {event.priceRange.min === event.priceRange.max
                ? formatPrice(event.priceRange.min)
                : `${formatPrice(event.priceRange.min)} - ${formatPrice(event.priceRange.max)}`}
            </div>
          )}
        </CardContent>
      </Card>
    </Link>
  )
}
