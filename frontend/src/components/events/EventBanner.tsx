import { useState, useEffect } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Link } from '@tanstack/react-router'

interface BannerEvent {
  id: string
  title: string
  titleEn?: string
  bannerUrl?: string
  startDate: string
}

export function EventBanner({ events }: { events: BannerEvent[] }) {
  const [current, setCurrent] = useState(0)

  useEffect(() => {
    if (events.length <= 1) return
    const interval = setInterval(() => {
      setCurrent((prev) => (prev + 1) % events.length)
    }, 5000)
    return () => clearInterval(interval)
  }, [events.length])

  if (events.length === 0) return null

  const event = events[current]

  const colors = [
    'from-purple-600 to-blue-600',
    'from-orange-500 to-red-500',
    'from-green-500 to-teal-500',
    'from-pink-500 to-purple-500',
    'from-yellow-500 to-orange-500',
  ]

  return (
    <div className="relative overflow-hidden rounded-xl h-[300px] md:h-[400px]">
      <div className={`absolute inset-0 bg-gradient-to-r ${colors[current % colors.length]} transition-all duration-700`} />
      <div className="relative z-10 flex items-center h-full px-8 md:px-16">
        <div className="text-white max-w-xl">
          <h2 className="text-2xl md:text-4xl font-bold mb-2">{event.title}</h2>
          {event.titleEn && (
            <p className="text-lg md:text-xl opacity-80 mb-4">{event.titleEn}</p>
          )}
          <Link to="/events/$eventId" params={{ eventId: event.id }}>
            <Button size="lg" variant="secondary">
              ดูรายละเอียด
            </Button>
          </Link>
        </div>
      </div>

      {events.length > 1 && (
        <>
          <button
            onClick={() => setCurrent((prev) => (prev - 1 + events.length) % events.length)}
            className="absolute left-4 top-1/2 -translate-y-1/2 z-20 bg-white/20 hover:bg-white/40 rounded-full p-2 transition"
          >
            <ChevronLeft className="h-6 w-6 text-white" />
          </button>
          <button
            onClick={() => setCurrent((prev) => (prev + 1) % events.length)}
            className="absolute right-4 top-1/2 -translate-y-1/2 z-20 bg-white/20 hover:bg-white/40 rounded-full p-2 transition"
          >
            <ChevronRight className="h-6 w-6 text-white" />
          </button>

          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 flex gap-2">
            {events.map((_, i) => (
              <button
                key={i}
                onClick={() => setCurrent(i)}
                className={`w-3 h-3 rounded-full transition ${i === current ? 'bg-white' : 'bg-white/40'}`}
              />
            ))}
          </div>
        </>
      )}
    </div>
  )
}
