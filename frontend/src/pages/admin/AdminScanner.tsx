import { useState } from 'react'
import { QrCode, CheckCircle, XCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { api } from '@/lib/api'

export function AdminScanner() {
  const [ticketCode, setTicketCode] = useState('')
  const [result, setResult] = useState<any>(null)
  const [loading, setLoading] = useState(false)

  const handleScan = async () => {
    if (!ticketCode.trim()) return
    setLoading(true)
    setResult(null)
    try {
      const data = await api.admin.scanTicket(ticketCode.trim())
      setResult(data)
    } catch (e: any) {
      setResult({ valid: false, error: e.message })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-lg mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-6 text-center">Scan บัตรเข้างาน</h1>

      <Card className="mb-6">
        <CardContent className="p-6">
          <div className="text-center mb-6">
            <QrCode className="h-16 w-16 mx-auto text-muted-foreground mb-2" />
            <p className="text-sm text-muted-foreground">
              กรอกรหัสบัตร (Ticket Code) เพื่อตรวจสอบ
            </p>
          </div>

          <div className="flex gap-2">
            <Input
              placeholder="TTM-XXXXXXXX"
              value={ticketCode}
              onChange={(e) => setTicketCode(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleScan()}
              className="font-mono"
            />
            <Button onClick={handleScan} disabled={loading}>
              {loading ? 'ตรวจสอบ...' : 'ตรวจสอบ'}
            </Button>
          </div>
        </CardContent>
      </Card>

      {result && (
        <Card className={result.valid ? 'border-green-500' : 'border-red-500'}>
          <CardContent className="p-6 text-center">
            {result.valid ? (
              <>
                <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-4" />
                <h2 className="text-xl font-bold text-green-600 mb-4">บัตรถูกต้อง!</h2>
                <div className="text-left space-y-2 text-sm">
                  <p><span className="text-muted-foreground">อีเวนต์:</span> {result.ticket?.event}</p>
                  <p><span className="text-muted-foreground">โซน:</span> {result.ticket?.zone}</p>
                  {result.ticket?.seat && <p><span className="text-muted-foreground">ที่นั่ง:</span> {result.ticket.seat}</p>}
                  <p><span className="text-muted-foreground">ผู้ถือบัตร:</span> {result.ticket?.holder}</p>
                </div>
              </>
            ) : (
              <>
                <XCircle className="h-16 w-16 text-red-500 mx-auto mb-4" />
                <h2 className="text-xl font-bold text-red-600 mb-2">บัตรไม่ถูกต้อง</h2>
                <p className="text-muted-foreground">{result.error}</p>
              </>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  )
}
