import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { useCartStore } from '@/store/cartStore'
import { formatPrice } from '@/lib/utils'

export function OrderSummary() {
  const { items, getTotalAmount, getServiceFee, getGrandTotal } = useCartStore()

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">สรุปรายการ</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {items.map((item) => (
          <div key={item.zoneId} className="flex justify-between text-sm">
            <span>
              {item.zoneName} x {item.quantity}
            </span>
            <span>{formatPrice(item.price * item.quantity)}</span>
          </div>
        ))}
        <Separator />
        <div className="flex justify-between text-sm">
          <span>ราคาบัตร</span>
          <span>{formatPrice(getTotalAmount())}</span>
        </div>
        <div className="flex justify-between text-sm text-muted-foreground">
          <span>ค่าบริการ (5%)</span>
          <span>{formatPrice(getServiceFee())}</span>
        </div>
        <Separator />
        <div className="flex justify-between font-bold text-lg">
          <span>รวมทั้งหมด</span>
          <span className="text-primary">{formatPrice(getGrandTotal())}</span>
        </div>
      </CardContent>
    </Card>
  )
}
