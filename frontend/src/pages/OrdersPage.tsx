import { useEffect, useState } from 'react'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { OrderHistory } from '@/components/account/OrderHistory'
import { api } from '@/lib/api'

export function OrdersPage() {
  const [orders, setOrders] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.getOrders().then((data) => {
      setOrders(data as any[])
    }).catch(console.error).finally(() => setLoading(false))
  }, [])

  if (loading) {
    return <div className="text-center py-16">กำลังโหลด...</div>
  }

  const filterOrders = (status?: string) => {
    if (!status || status === 'all') return orders
    return orders.filter(o => o.status === status)
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-6">ประวัติการสั่งซื้อ</h1>

      <Tabs defaultValue="all">
        <TabsList>
          <TabsTrigger value="all">ทั้งหมด ({orders.length})</TabsTrigger>
          <TabsTrigger value="awaiting_payment">รอชำระ</TabsTrigger>
          <TabsTrigger value="paid">ชำระแล้ว</TabsTrigger>
          <TabsTrigger value="cancelled">ยกเลิก</TabsTrigger>
        </TabsList>
        <TabsContent value="all" className="mt-4">
          <OrderHistory orders={filterOrders()} />
        </TabsContent>
        <TabsContent value="awaiting_payment" className="mt-4">
          <OrderHistory orders={filterOrders('awaiting_payment')} />
        </TabsContent>
        <TabsContent value="paid" className="mt-4">
          <OrderHistory orders={filterOrders('paid')} />
        </TabsContent>
        <TabsContent value="cancelled" className="mt-4">
          <OrderHistory orders={filterOrders('cancelled')} />
        </TabsContent>
      </Tabs>
    </div>
  )
}
