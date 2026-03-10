import { Ticket } from 'lucide-react'

export function Footer() {
  return (
    <footer className="bg-gray-900 text-gray-300 mt-auto">
      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div>
            <div className="flex items-center gap-2 text-white font-bold text-lg mb-4">
              <Ticket className="h-6 w-6" />
              ThaiTicket
            </div>
            <p className="text-sm">แพลตฟอร์มจำหน่ายบัตรอีเวนต์ชั้นนำของประเทศไทย</p>
          </div>
          <div>
            <h4 className="text-white font-semibold mb-3">หมวดหมู่</h4>
            <ul className="space-y-2 text-sm">
              <li>คอนเสิร์ต</li>
              <li>กีฬา</li>
              <li>การแสดง</li>
              <li>สัมมนา</li>
            </ul>
          </div>
          <div>
            <h4 className="text-white font-semibold mb-3">บริการ</h4>
            <ul className="space-y-2 text-sm">
              <li>วิธีการซื้อบัตร</li>
              <li>วิธีการชำระเงิน</li>
              <li>นโยบายการคืนเงิน</li>
              <li>คำถามที่พบบ่อย</li>
            </ul>
          </div>
          <div>
            <h4 className="text-white font-semibold mb-3">ติดต่อเรา</h4>
            <ul className="space-y-2 text-sm">
              <li>โทร: 02-xxx-xxxx</li>
              <li>อีเมล: support@thaiticket.com</li>
              <li>LINE: @thaiticket</li>
            </ul>
          </div>
        </div>
        <div className="border-t border-gray-700 mt-8 pt-8 text-sm text-center">
          <p>&copy; 2026 ThaiTicket. All rights reserved.</p>
        </div>
      </div>
    </footer>
  )
}
