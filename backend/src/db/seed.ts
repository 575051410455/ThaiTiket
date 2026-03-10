import { db } from './index'
import { users, categories, venues, events, ticketZones, seats } from './schema'
import bcrypt from 'bcryptjs'

async function seed() {
  console.log('Seeding database...')

  // Clear existing data
  await db.delete(seats)
  await db.delete(ticketZones)
  await db.delete(events)
  await db.delete(venues)
  await db.delete(categories)
  await db.delete(users)

  // Users
  const hashedPassword = await bcrypt.hash('password123', 10)
  const [admin] = await db.insert(users).values([
    { email: 'admin@thaiticket.com', password: hashedPassword, firstName: 'Admin', lastName: 'System', role: 'admin' },
    { email: 'organizer@thaiticket.com', password: hashedPassword, firstName: 'สมชาย', lastName: 'จัดงาน', role: 'organizer', phone: '0812345678' },
    { email: 'user@thaiticket.com', password: hashedPassword, firstName: 'สมหญิง', lastName: 'ดูงาน', role: 'customer', phone: '0899876543' },
  ]).returning()

  // Categories
  const [catConcert, catSport, catShow, catSeminar] = await db.insert(categories).values([
    { name: 'คอนเสิร์ต', slug: 'concert', icon: 'Music' },
    { name: 'กีฬา', slug: 'sport', icon: 'Trophy' },
    { name: 'การแสดง', slug: 'show', icon: 'Theater' },
    { name: 'สัมมนา', slug: 'seminar', icon: 'GraduationCap' },
  ]).returning()

  // Venues
  const [venueImpact, venueRajamangala, venueTCC] = await db.insert(venues).values([
    {
      name: 'อิมแพ็ค อารีน่า เมืองทองธานี',
      address: '99 ถ.แจ้งวัฒนะ',
      city: 'ปากเกร็ด',
      province: 'นนทบุรี',
      capacity: 12000,
      imageUrl: '/venues/impact-arena.jpg',
    },
    {
      name: 'สนามราชมังคลากีฬาสถาน',
      address: 'ถ.รามคำแหง',
      city: 'บางกะปิ',
      province: 'กรุงเทพฯ',
      capacity: 49722,
      imageUrl: '/venues/rajamangala.jpg',
    },
    {
      name: 'TCC Hall',
      address: '16 ถ.ลาดพร้าว',
      city: 'จตุจักร',
      province: 'กรุงเทพฯ',
      capacity: 3000,
      imageUrl: '/venues/tcc-hall.jpg',
    },
  ]).returning()

  // Events
  const now = new Date()
  const nextMonth = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000)
  const nextWeek = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000)
  const twoMonths = new Date(now.getTime() + 60 * 24 * 60 * 60 * 1000)

  const eventData = await db.insert(events).values([
    {
      title: 'BNK48 16th Single "มะลิ" Handshake Event',
      titleEn: 'BNK48 16th Single Handshake Event',
      description: 'มาพบปะจับมือกับสมาชิก BNK48 ในงาน Handshake Event สำหรับซิงเกิลที่ 16 พร้อมการแสดงมินิคอนเสิร์ตสุดพิเศษ',
      categoryId: catConcert.id,
      venueId: venueImpact.id,
      organizerId: admin.id,
      posterUrl: '/events/bnk48-poster.jpg',
      bannerUrl: '/events/bnk48-banner.jpg',
      status: 'on_sale',
      startDate: nextMonth,
      endDate: nextMonth,
      saleStartDate: now,
      saleEndDate: nextWeek,
    },
    {
      title: 'Bodyslam คอนเสิร์ตใหญ่ "ปลายทาง"',
      titleEn: 'Bodyslam Concert "Destination"',
      description: 'คอนเสิร์ตใหญ่ประจำปีของ Bodyslam กับธีม "ปลายทาง" ที่อิมแพ็ค อารีน่า เตรียมตัวพบกับเพลงฮิตมากมาย',
      categoryId: catConcert.id,
      venueId: venueImpact.id,
      organizerId: admin.id,
      posterUrl: '/events/bodyslam-poster.jpg',
      bannerUrl: '/events/bodyslam-banner.jpg',
      status: 'on_sale',
      startDate: twoMonths,
      endDate: twoMonths,
      saleStartDate: now,
      saleEndDate: nextMonth,
    },
    {
      title: 'ไทยลีก 2026: บุรีรัมย์ ยูไนเต็ด vs เมืองทอง ยูไนเต็ด',
      titleEn: 'Thai League 2026: Buriram vs Muangthong',
      description: 'ศึกฟุตบอลไทยลีก ฤดูกาล 2026 คู่บิ๊กแมตช์ระหว่างบุรีรัมย์ ยูไนเต็ด พบ เมืองทอง ยูไนเต็ด',
      categoryId: catSport.id,
      venueId: venueRajamangala.id,
      organizerId: admin.id,
      posterUrl: '/events/thai-league-poster.jpg',
      bannerUrl: '/events/thai-league-banner.jpg',
      status: 'on_sale',
      startDate: nextWeek,
      endDate: nextWeek,
      saleStartDate: now,
      saleEndDate: nextWeek,
    },
    {
      title: 'เดอะ แฟนตอม ออฟ ดิ โอเปร่า (Bangkok)',
      titleEn: 'The Phantom of the Opera Bangkok',
      description: 'ละครเวทีระดับโลก "The Phantom of the Opera" เปิดการแสดงครั้งแรกในประเทศไทย ที่ TCC Hall',
      categoryId: catShow.id,
      venueId: venueTCC.id,
      organizerId: admin.id,
      posterUrl: '/events/phantom-poster.jpg',
      bannerUrl: '/events/phantom-banner.jpg',
      status: 'published',
      startDate: twoMonths,
      endDate: new Date(twoMonths.getTime() + 30 * 24 * 60 * 60 * 1000),
      saleStartDate: nextWeek,
      saleEndDate: twoMonths,
    },
    {
      title: 'Tech Conference Bangkok 2026',
      titleEn: 'Tech Conference Bangkok 2026',
      description: 'งานสัมมนาเทคโนโลยีที่ใหญ่ที่สุดในประเทศไทย พบกับ Speaker ระดับโลก และ Workshop มากมาย',
      categoryId: catSeminar.id,
      venueId: venueTCC.id,
      organizerId: admin.id,
      posterUrl: '/events/tech-conf-poster.jpg',
      bannerUrl: '/events/tech-conf-banner.jpg',
      status: 'on_sale',
      startDate: nextMonth,
      endDate: new Date(nextMonth.getTime() + 2 * 24 * 60 * 60 * 1000),
      saleStartDate: now,
      saleEndDate: nextMonth,
    },
  ]).returning()

  // Ticket Zones for each event
  for (const event of eventData) {
    const zones = await db.insert(ticketZones).values([
      { eventId: event.id, name: 'VIP', description: 'โซน VIP ใกล้เวที', price: '4500.00', totalSeats: 200, availableSeats: 200, color: '#FFD700', sortOrder: 1 },
      { eventId: event.id, name: 'Gold', description: 'โซนทอง', price: '3000.00', totalSeats: 500, availableSeats: 500, color: '#FFA500', sortOrder: 2 },
      { eventId: event.id, name: 'Silver', description: 'โซนเงิน', price: '2000.00', totalSeats: 800, availableSeats: 800, color: '#C0C0C0', sortOrder: 3 },
      { eventId: event.id, name: 'Standing', description: 'โซนยืน', price: '1500.00', totalSeats: 1000, availableSeats: 1000, color: '#4CAF50', sortOrder: 4 },
    ]).returning()

    // Create seats for VIP and Gold zones (assigned seating)
    for (const zone of zones.slice(0, 2)) {
      const rows = ['A', 'B', 'C', 'D', 'E']
      const seatsPerRow = zone.name === 'VIP' ? 40 : 100
      const seatValues = []
      for (const row of rows) {
        for (let num = 1; num <= seatsPerRow; num++) {
          seatValues.push({ zoneId: zone.id, row, number: num, status: 'available' as const })
        }
      }
      await db.insert(seats).values(seatValues)
    }
  }

  console.log('Seed completed!')
  process.exit(0)
}

seed().catch((e) => {
  console.error('Seed failed:', e)
  process.exit(1)
})
