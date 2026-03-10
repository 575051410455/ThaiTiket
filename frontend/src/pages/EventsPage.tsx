import { useEffect, useState } from 'react'
import { useSearch } from '@tanstack/react-router'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { EventCard } from '@/components/events/EventCard'
import { Skeleton } from '@/components/ui/skeleton'
import { Search, Filter } from 'lucide-react'
import { api } from '@/lib/api'

export function EventsPage() {
  const [events, setEvents] = useState<any[]>([])
  const [categories, setCategories] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState<string>('')
  const [sort, setSort] = useState<string>('')

  const fetchEvents = async () => {
    setLoading(true)
    try {
      const params: Record<string, string> = { page: page.toString(), limit: '12' }
      if (search) params.search = search
      if (category) params.category = category
      if (sort) params.sort = sort

      const [eventsData, catsData] = await Promise.all([
        api.getEvents(params),
        categories.length ? Promise.resolve(categories) : api.getCategories(),
      ])

      const data = eventsData as any
      setEvents(data.events || [])
      setTotal(data.total || 0)
      if (!categories.length) setCategories(catsData as any[])
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchEvents()
  }, [page, category, sort])

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    setPage(1)
    fetchEvents()
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-6">อีเวนต์ทั้งหมด</h1>

      {/* Filters */}
      <div className="flex flex-col md:flex-row gap-4 mb-8">
        <form onSubmit={handleSearch} className="flex-1 flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="ค้นหาอีเวนต์..."
              className="pl-10"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <Button type="submit">ค้นหา</Button>
        </form>

        <Select value={category} onValueChange={(v) => { setCategory(v === 'all' ? '' : v); setPage(1) }}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="หมวดหมู่" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">ทั้งหมด</SelectItem>
            {categories.map((cat: any) => (
              <SelectItem key={cat.id} value={cat.slug}>{cat.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={sort} onValueChange={(v) => { setSort(v); setPage(1) }}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="เรียงลำดับ" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="latest">ล่าสุด</SelectItem>
            <SelectItem value="date">วันที่ใกล้ถึง</SelectItem>
            <SelectItem value="price">ราคา</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Results */}
      {loading ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="space-y-3">
              <Skeleton className="aspect-[3/4] rounded-lg" />
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-3 w-1/2" />
            </div>
          ))}
        </div>
      ) : events.length === 0 ? (
        <div className="text-center py-16 text-muted-foreground">
          <p className="text-xl mb-2">ไม่พบอีเวนต์</p>
          <p>ลองปรับเงื่อนไขการค้นหาใหม่</p>
        </div>
      ) : (
        <>
          <p className="text-sm text-muted-foreground mb-4">พบ {total} อีเวนต์</p>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {events.map((event) => (
              <EventCard key={event.id} event={event} />
            ))}
          </div>

          {/* Pagination */}
          {total > 12 && (
            <div className="flex justify-center gap-2 mt-8">
              <Button
                variant="outline"
                disabled={page === 1}
                onClick={() => setPage(page - 1)}
              >
                ก่อนหน้า
              </Button>
              <span className="flex items-center px-4 text-sm text-muted-foreground">
                หน้า {page} จาก {Math.ceil(total / 12)}
              </span>
              <Button
                variant="outline"
                disabled={page >= Math.ceil(total / 12)}
                onClick={() => setPage(page + 1)}
              >
                ถัดไป
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  )
}
