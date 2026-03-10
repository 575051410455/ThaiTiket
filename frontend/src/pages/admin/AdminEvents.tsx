import { useEffect, useState } from 'react'
import { Link } from '@tanstack/react-router'
import { Plus, Edit, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { api } from '@/lib/api'
import { formatDate } from '@/lib/utils'

export function AdminEvents() {
  const [events, setEvents] = useState<any[]>([])
  const [venues, setVenues] = useState<any[]>([])
  const [categories, setCategories] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [showCreate, setShowCreate] = useState(false)
  const [formData, setFormData] = useState({
    title: '', titleEn: '', description: '', categoryId: '', venueId: '',
    startDate: '', endDate: '', saleStartDate: '', saleEndDate: '', status: 'draft',
  })

  const fetchData = async () => {
    try {
      const [evts, vns, cats] = await Promise.all([
        api.admin.getEvents(),
        api.admin.getVenues(),
        api.admin.getCategories(),
      ])
      setEvents(evts as any[])
      setVenues(vns as any[])
      setCategories(cats as any[])
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchData() }, [])

  const handleCreate = async () => {
    try {
      await api.admin.createEvent(formData)
      setShowCreate(false)
      setFormData({ title: '', titleEn: '', description: '', categoryId: '', venueId: '', startDate: '', endDate: '', saleStartDate: '', saleEndDate: '', status: 'draft' })
      fetchData()
    } catch (e) { console.error(e) }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('ยืนยันการลบ?')) return
    await api.admin.deleteEvent(id)
    fetchData()
  }

  const statusColors: Record<string, string> = {
    draft: 'bg-gray-500', published: 'bg-blue-500', on_sale: 'bg-green-500',
    sold_out: 'bg-red-500', cancelled: 'bg-gray-400', completed: 'bg-purple-500',
  }

  if (loading) return <div className="text-center py-16">กำลังโหลด...</div>

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">จัดการอีเวนต์</h1>
        <Dialog open={showCreate} onOpenChange={setShowCreate}>
          <DialogTrigger asChild>
            <Button className="gap-2"><Plus className="h-4 w-4" />สร้างอีเวนต์</Button>
          </DialogTrigger>
          <DialogContent className="max-w-lg max-h-[80vh] overflow-y-auto">
            <DialogHeader><DialogTitle>สร้างอีเวนต์ใหม่</DialogTitle></DialogHeader>
            <div className="space-y-4">
              <div><Label>ชื่อ (ไทย)</Label><Input value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} /></div>
              <div><Label>ชื่อ (EN)</Label><Input value={formData.titleEn} onChange={e => setFormData({...formData, titleEn: e.target.value})} /></div>
              <div><Label>รายละเอียด</Label><Textarea value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} /></div>
              <div><Label>หมวดหมู่</Label>
                <Select value={formData.categoryId} onValueChange={v => setFormData({...formData, categoryId: v})}>
                  <SelectTrigger><SelectValue placeholder="เลือก" /></SelectTrigger>
                  <SelectContent>{categories.map(c => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div><Label>สถานที่</Label>
                <Select value={formData.venueId} onValueChange={v => setFormData({...formData, venueId: v})}>
                  <SelectTrigger><SelectValue placeholder="เลือก" /></SelectTrigger>
                  <SelectContent>{venues.map(v => <SelectItem key={v.id} value={v.id}>{v.name}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div><Label>วันเริ่ม</Label><Input type="datetime-local" value={formData.startDate} onChange={e => setFormData({...formData, startDate: e.target.value})} /></div>
              <div><Label>วันสิ้นสุด</Label><Input type="datetime-local" value={formData.endDate} onChange={e => setFormData({...formData, endDate: e.target.value})} /></div>
              <div><Label>เปิดขายวันที่</Label><Input type="datetime-local" value={formData.saleStartDate} onChange={e => setFormData({...formData, saleStartDate: e.target.value})} /></div>
              <Button onClick={handleCreate} className="w-full">สร้าง</Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <div className="space-y-4">
        {events.map(event => (
          <Card key={event.id}>
            <CardContent className="p-4 flex items-center justify-between">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <h3 className="font-semibold">{event.title}</h3>
                  <Badge className={`${statusColors[event.status]} text-white text-xs`}>{event.status}</Badge>
                </div>
                <p className="text-sm text-muted-foreground">{event.venue?.name} | {formatDate(event.startDate)}</p>
              </div>
              <div className="flex gap-2">
                <Button size="icon" variant="outline" onClick={() => handleDelete(event.id)}>
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
