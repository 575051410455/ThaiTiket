import QRCode from 'qrcode'
import crypto from 'crypto'

export function generateTicketCode(eventId: string): string {
  const random = crypto.randomBytes(8).toString('hex')
  return `TTM-${random.toUpperCase()}`
}

export function generateTicketQRData(ticketCode: string, eventId: string): string {
  const hash = crypto.createHash('sha256').update(`${ticketCode}:${eventId}:thaiticket-secret`).digest('hex').substring(0, 16)
  return `TTM:${ticketCode}:${eventId}:${hash}`
}

export async function generateQRImage(data: string): Promise<string> {
  return QRCode.toDataURL(data, {
    width: 300,
    margin: 2,
    color: { dark: '#000000', light: '#FFFFFF' },
  })
}

export function verifyTicketQR(qrData: string): { valid: boolean; ticketCode?: string; eventId?: string } {
  const parts = qrData.split(':')
  if (parts.length !== 4 || parts[0] !== 'TTM') {
    return { valid: false }
  }

  const [, ticketCode, eventId, hash] = parts
  const expectedHash = crypto.createHash('sha256').update(`${ticketCode}:${eventId}:thaiticket-secret`).digest('hex').substring(0, 16)

  return {
    valid: hash === expectedHash,
    ticketCode,
    eventId,
  }
}

export function generateOrderNumber(): string {
  const num = Math.floor(Math.random() * 9999999).toString().padStart(7, '0')
  return `TTM-${num}`
}
