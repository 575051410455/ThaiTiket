import { useEffect, useState } from 'react'
import { Link } from '@tanstack/react-router'
import { Calendar, ShoppingBag, BarChart3, QrCode, Users, DollarSign } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { useAuthStore } from '@/store/authStore'
import { api } from '@/lib/api'

export function AdminDashboard() {
  const { user } = useAuthStore()
  const [stats, setStats] = useState({ events: 0, orders: 0, revenue: 0 })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      api.admin.getEvents(),
      api.admin.getOrders(),
    ]).then(([events, orders]) => {
      const eventList = events as any[]
      const orderList = orders as any[]
      const totalRevenue = orderList
        .filter((o: any) => o.status === 'paid')
        .reduce((sum: number, o: any) => sum + Number(o.totalAmount), 0)
      setStats({
        events: eventList.length,
        orders: orderList.length,
        revenue: totalRevenue,
      })
    }).catch(console.error).finally(() => setLoading(false))
  }, [])

  if (user?.role !== 'admin') {
    return <div className="text-center py-16 text-muted-foreground">ไม่มีสิทธิ์เข้าถึง</div>
  }

  const cards = [
    { icon: Calendar, label: 'อีเวนต์ทั้งหมด', value: stats.events, to: '/admin/events' },
    { icon: ShoppingBag, label: 'ออเดอร์ทั้งหมด', value: stats.orders, to: '/admin/orders' },
    { icon: DollarSign, label: 'รายได้รวม', value: `${stats.revenue.toLocaleString('th-TH')} บาท`, to: '/admin/orders' },
  ]

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl font-bold">Admin Dashboard</h1>
        <Link to="/admin/scanner">
          <Button className="gap-2">
            <QrCode className="h-4 w-4" />
            Scan บัตร
          </Button>
        </Link>
      </div>

      <div className="grid md:grid-cols-3 gap-6 mb-8">
        {cards.map((card) => {
          const Icon = card.icon
          return (
            <Link key={card.label} to={card.to}>
              <Card className="hover:shadow-md transition cursor-pointer">
                <CardContent className="p-6">
                  <div className="flex items-center gap-4">
                    <div className="p-3 bg-primary/10 rounded-lg">
                      <Icon className="h-6 w-6 text-primary" />
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">{card.label}</p>
                      <p className="text-2xl font-bold">{card.value}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </Link>
          )
        })}
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <Link to="/admin/events">
          <Card className="hover:shadow-md transition cursor-pointer">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Calendar className="h-5 w-5" />
                จัดการอีเวนต์
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">สร้าง แก้ไข ลบ อีเวนต์ และกำหนดโซนที่นั่ง</p>
            </CardContent>
          </Card>
        </Link>

        <Link to="/admin/orders">
          <Card className="hover:shadow-md transition cursor-pointer">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <ShoppingBag className="h-5 w-5" />
                จัดการออเดอร์
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">ดูรายการสั่งซื้อ สถานะ และรายงานยอดขาย</p>
            </CardContent>
          </Card>
        </Link>
      </div>
    </div>
  )
}
