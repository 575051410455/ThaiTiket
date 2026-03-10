import { Link } from '@tanstack/react-router'
import { User, ShoppingBag, Ticket, Star, Settings } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { useAuthStore } from '@/store/authStore'

export function AccountPage() {
  const { user, isAuthenticated } = useAuthStore()

  if (!isAuthenticated || !user) {
    return (
      <div className="text-center py-16 text-muted-foreground">
        <p>กรุณาเข้าสู่ระบบ</p>
      </div>
    )
  }

  const menuItems = [
    { icon: ShoppingBag, label: 'ประวัติการสั่งซื้อ', to: '/account/orders' },
    { icon: Ticket, label: 'บัตรของฉัน', to: '/account/tickets' },
    { icon: Star, label: 'คะแนนสะสม', to: '/account/points' },
  ]

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      {/* Profile Card */}
      <Card className="mb-8">
        <CardContent className="p-6 flex items-center gap-4">
          <Avatar className="h-16 w-16">
            <AvatarFallback className="text-xl bg-primary text-primary-foreground">
              {user.firstName[0]}
            </AvatarFallback>
          </Avatar>
          <div>
            <h1 className="text-xl font-bold">{user.firstName} {user.lastName}</h1>
            <p className="text-muted-foreground">{user.email}</p>
            <p className="text-sm text-muted-foreground capitalize">{user.role}</p>
          </div>
        </CardContent>
      </Card>

      {/* Menu */}
      <div className="space-y-3">
        {menuItems.map((item) => {
          const Icon = item.icon
          return (
            <Link key={item.to} to={item.to}>
              <Card className="hover:shadow-md transition cursor-pointer">
                <CardContent className="p-4 flex items-center gap-4">
                  <div className="p-2 bg-primary/10 rounded-lg">
                    <Icon className="h-5 w-5 text-primary" />
                  </div>
                  <span className="font-medium">{item.label}</span>
                </CardContent>
              </Card>
            </Link>
          )
        })}
      </div>
    </div>
  )
}
