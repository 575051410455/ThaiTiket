import { useEffect, useState } from 'react'
import { Link } from '@tanstack/react-router'
import { Music, Trophy, Theater, GraduationCap, ArrowRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { EventCard } from '@/components/events/EventCard'
import { EventBanner } from '@/components/events/EventBanner'
import { api } from '@/lib/api'

const categoryIcons: Record<string, any> = {
  Music, Trophy, Theater, GraduationCap,
}

export function HomePage() {
  const [events, setEvents] = useState<any[]>([])
  const [categories, setCategories] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      api.getEvents({ limit: '8' }),
      api.getCategories(),
    ]).then(([eventsData, catsData]) => {
      setEvents((eventsData as any).events || [])
      setCategories(catsData as any[])
    }).catch(console.error).finally(() => setLoading(false))
  }, [])

  const featuredEvents = events.filter(e => e.status === 'on_sale').slice(0, 3)
  const upcomingEvents = events.slice(0, 8)

  return (
    <div>
      {/* Hero Banner */}
      <section className="max-w-7xl mx-auto px-4 pt-6">
        <EventBanner events={featuredEvents} />
      </section>

      {/* Categories */}
      <section className="max-w-7xl mx-auto px-4 py-10">
        <h2 className="text-2xl font-bold mb-6">หมวดหมู่</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {categories.map((cat) => {
            const Icon = categoryIcons[cat.icon] || Music
            return (
              <Link
                key={cat.id}
                to="/events"
                search={{ category: cat.slug }}
                className="flex flex-col items-center gap-3 p-6 bg-gradient-to-br from-primary/5 to-primary/10 rounded-xl hover:from-primary/10 hover:to-primary/20 transition group"
              >
                <div className="p-4 bg-primary/10 rounded-full group-hover:bg-primary/20 transition">
                  <Icon className="h-8 w-8 text-primary" />
                </div>
                <span className="font-semibold">{cat.name}</span>
              </Link>
            )
          })}
        </div>
      </section>

      {/* Hot Events */}
      <section className="max-w-7xl mx-auto px-4 pb-10">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold">อีเวนต์ยอดนิยม</h2>
          <Link to="/events">
            <Button variant="ghost" className="gap-1">
              ดูทั้งหมด <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="animate-pulse">
                <div className="aspect-[3/4] bg-gray-200 rounded-lg" />
                <div className="h-4 bg-gray-200 rounded mt-3" />
                <div className="h-3 bg-gray-200 rounded mt-2 w-2/3" />
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {upcomingEvents.map((event) => (
              <EventCard key={event.id} event={event} />
            ))}
          </div>
        )}
      </section>

      {/* CTA Section */}
      <section className="bg-primary text-primary-foreground py-16">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold mb-4">พร้อมสนุกกับอีเวนต์สุดพิเศษ?</h2>
          <p className="text-lg opacity-80 mb-6">ค้นหาและจองบัตรอีเวนต์ที่คุณชื่นชอบได้เลย</p>
          <Link to="/events">
            <Button size="lg" variant="secondary">
              ดูอีเวนต์ทั้งหมด
            </Button>
          </Link>
        </div>
      </section>
    </div>
  )
}
