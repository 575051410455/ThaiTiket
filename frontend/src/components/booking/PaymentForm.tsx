import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { CreditCard, QrCode, Wallet, Store } from 'lucide-react'

interface PaymentFormProps {
  onSubmit: (method: string) => void
  loading?: boolean
}

const paymentMethods = [
  { id: 'credit_card', label: 'บัตรเครดิต/เดบิต', icon: CreditCard },
  { id: 'promptpay', label: 'PromptPay', icon: QrCode },
  { id: 'truemoney', label: 'TrueMoney Wallet', icon: Wallet },
  { id: 'shopee_pay', label: 'ShopeePay', icon: Wallet },
  { id: 'counter', label: 'จ่ายที่เคาน์เตอร์ (7-11)', icon: Store },
]

export function PaymentForm({ onSubmit, loading }: PaymentFormProps) {
  const [selected, setSelected] = useState<string>('')

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">เลือกวิธีชำระเงิน</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {paymentMethods.map((method) => {
          const Icon = method.icon
          return (
            <div
              key={method.id}
              onClick={() => setSelected(method.id)}
              className={`flex items-center gap-3 p-4 rounded-lg border cursor-pointer transition ${
                selected === method.id ? 'border-primary bg-primary/5' : 'hover:border-gray-300'
              }`}
            >
              <div className={`p-2 rounded-full ${selected === method.id ? 'bg-primary text-primary-foreground' : 'bg-gray-100'}`}>
                <Icon className="h-5 w-5" />
              </div>
              <Label className="cursor-pointer font-medium">{method.label}</Label>
            </div>
          )
        })}

        <Button
          className="w-full mt-4"
          size="lg"
          disabled={!selected || loading}
          onClick={() => onSubmit(selected)}
        >
          {loading ? 'กำลังดำเนินการ...' : 'ชำระเงิน'}
        </Button>
      </CardContent>
    </Card>
  )
}
