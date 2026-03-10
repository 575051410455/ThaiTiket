import { createRouter, createRootRoute, createRoute, Outlet } from '@tanstack/react-router'
import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'
import { HomePage } from '@/pages/HomePage'
import { EventsPage } from '@/pages/EventsPage'
import { EventDetailPage } from '@/pages/EventDetailPage'
import { QueuePage } from '@/pages/QueuePage'
import { BookingPage } from '@/pages/BookingPage'
import { CheckoutPage } from '@/pages/CheckoutPage'
import { PaymentPage } from '@/pages/PaymentPage'
import { SuccessPage } from '@/pages/SuccessPage'
import { AccountPage } from '@/pages/AccountPage'
import { OrdersPage } from '@/pages/OrdersPage'
import { TicketsPage } from '@/pages/TicketsPage'
import { PointsPage } from '@/pages/PointsPage'
import { AdminDashboard } from '@/pages/admin/AdminDashboard'
import { AdminEvents } from '@/pages/admin/AdminEvents'
import { AdminOrders } from '@/pages/admin/AdminOrders'
import { AdminScanner } from '@/pages/admin/AdminScanner'

// Root layout
const rootRoute = createRootRoute({
  component: () => (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  ),
})

const indexRoute = createRoute({ getParentRoute: () => rootRoute, path: '/', component: HomePage })
const eventsRoute = createRoute({ getParentRoute: () => rootRoute, path: '/events', component: EventsPage })
const eventDetailRoute = createRoute({ getParentRoute: () => rootRoute, path: '/events/$eventId', component: EventDetailPage })
const queueRoute = createRoute({ getParentRoute: () => rootRoute, path: '/events/$eventId/queue', component: QueuePage })
const bookingRoute = createRoute({ getParentRoute: () => rootRoute, path: '/events/$eventId/booking', component: BookingPage })
const checkoutRoute = createRoute({ getParentRoute: () => rootRoute, path: '/checkout', component: CheckoutPage })
const paymentRoute = createRoute({ getParentRoute: () => rootRoute, path: '/checkout/payment', component: PaymentPage })
const successRoute = createRoute({ getParentRoute: () => rootRoute, path: '/checkout/success', component: SuccessPage })
const accountRoute = createRoute({ getParentRoute: () => rootRoute, path: '/account', component: AccountPage })
const ordersRoute = createRoute({ getParentRoute: () => rootRoute, path: '/account/orders', component: OrdersPage })
const ticketsRoute = createRoute({ getParentRoute: () => rootRoute, path: '/account/tickets', component: TicketsPage })
const pointsRoute = createRoute({ getParentRoute: () => rootRoute, path: '/account/points', component: PointsPage })
const adminRoute = createRoute({ getParentRoute: () => rootRoute, path: '/admin', component: AdminDashboard })
const adminEventsRoute = createRoute({ getParentRoute: () => rootRoute, path: '/admin/events', component: AdminEvents })
const adminOrdersRoute = createRoute({ getParentRoute: () => rootRoute, path: '/admin/orders', component: AdminOrders })
const adminScannerRoute = createRoute({ getParentRoute: () => rootRoute, path: '/admin/scanner', component: AdminScanner })

const routeTree = rootRoute.addChildren([
  indexRoute,
  eventsRoute,
  eventDetailRoute,
  queueRoute,
  bookingRoute,
  checkoutRoute,
  paymentRoute,
  successRoute,
  accountRoute,
  ordersRoute,
  ticketsRoute,
  pointsRoute,
  adminRoute,
  adminEventsRoute,
  adminOrdersRoute,
  adminScannerRoute,
])

export const router = createRouter({ routeTree })

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router
  }
}
