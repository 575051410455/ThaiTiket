import { Star } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

export function PointsPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-6">คะแนนสะสม TTM Points</h1>

      <Card className="mb-8">
        <CardContent className="p-8 text-center">
          <Star className="h-12 w-12 text-yellow-500 mx-auto mb-3" />
          <p className="text-4xl font-bold">0</p>
          <p className="text-muted-foreground mt-1">คะแนนสะสม</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">วิธีสะสมคะแนน</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm text-muted-foreground">
          <p>- ซื้อบัตรทุก 100 บาท รับ 1 คะแนน</p>
          <p>- คะแนนสามารถนำไปแลกส่วนลดในการซื้อบัตรครั้งถัดไป</p>
          <p>- คะแนนมีอายุ 1 ปี นับจากวันที่ได้รับ</p>
        </CardContent>
      </Card>
    </div>
  )
}
