import { db } from '../db'
import { payments, orders, orderItems, ticketZones } from '../db/schema'
import { eq, sql } from 'drizzle-orm'

export async function initiatePayment(orderId: string, method: string, amount: number) {
  const [payment] = await db.insert(payments).values({
    orderId,
    amount: amount.toString(),
    method,
    status: 'pending',
  }).returning()

  // Update order status
  await db.update(orders)
    .set({
      status: 'awaiting_payment',
      paymentMethod: method as any,
      expiresAt: new Date(Date.now() + 15 * 60 * 1000),
    })
    .where(eq(orders.id, orderId))

  // For PromptPay, generate QR payload
  if (method === 'promptpay') {
    return {
      payment,
      promptpayData: {
        amount,
        accountId: '0812345678', // Demo account
      },
    }
  }

  return { payment }
}

export async function processPayment(paymentId: string, transactionId: string) {
  const [payment] = await db.update(payments)
    .set({
      status: 'success',
      transactionId,
      paidAt: new Date(),
    })
    .where(eq(payments.id, paymentId))
    .returning()

  if (payment) {
    // Update order status
    await db.update(orders)
      .set({ status: 'paid', paymentRef: transactionId })
      .where(eq(orders.id, payment.orderId))

    // Update seat availability
    const items = await db.query.orderItems.findMany({
      where: eq(orderItems.orderId, payment.orderId),
    })

    for (const item of items) {
      await db.update(ticketZones)
        .set({ availableSeats: sql`${ticketZones.availableSeats} - ${item.quantity}` })
        .where(eq(ticketZones.id, item.zoneId))
    }
  }

  return payment
}
