import { useState } from 'react'
import { Link, useNavigate } from '@tanstack/react-router'
import { Search, User, Menu, X, Ticket, LogOut } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet'
import { useAuthStore } from '@/store/authStore'
import { AuthModal } from '@/components/layout/AuthModal'

export function Navbar() {
  const { user, isAuthenticated, logout } = useAuthStore()
  const [searchQuery, setSearchQuery] = useState('')
  const [showAuth, setShowAuth] = useState(false)
  const navigate = useNavigate()

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (searchQuery.trim()) {
      navigate({ to: '/events', search: { search: searchQuery } } as any)
    }
  }

  return (
    <>
      <nav className="sticky top-0 z-50 bg-white border-b shadow-sm">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <Link to="/" className="flex items-center gap-2 text-primary font-bold text-xl">
              <Ticket className="h-7 w-7" />
              <span className="hidden sm:inline">ThaiTicket</span>
            </Link>

            {/* Search */}
            <form onSubmit={handleSearch} className="hidden md:flex items-center flex-1 max-w-md mx-8">
              <div className="relative w-full">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="ค้นหาอีเวนต์..."
                  className="pl-10"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
            </form>

            {/* Nav Links */}
            <div className="hidden md:flex items-center gap-4">
              <Link to="/events" className="text-sm text-muted-foreground hover:text-foreground transition">
                อีเวนต์ทั้งหมด
              </Link>

              {isAuthenticated ? (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="sm" className="gap-2">
                      <User className="h-4 w-4" />
                      {user?.firstName}
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem asChild>
                      <Link to="/account">โปรไฟล์</Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link to="/account/orders">ประวัติการสั่งซื้อ</Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link to="/account/tickets">บัตรของฉัน</Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link to="/account/points">คะแนนสะสม</Link>
                    </DropdownMenuItem>
                    {user?.role === 'admin' && (
                      <>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem asChild>
                          <Link to="/admin">Admin Dashboard</Link>
                        </DropdownMenuItem>
                      </>
                    )}
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={logout} className="text-destructive">
                      <LogOut className="h-4 w-4 mr-2" />
                      ออกจากระบบ
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              ) : (
                <Button onClick={() => setShowAuth(true)} size="sm">
                  เข้าสู่ระบบ
                </Button>
              )}
            </div>

            {/* Mobile menu */}
            <Sheet>
              <SheetTrigger asChild className="md:hidden">
                <Button variant="ghost" size="icon">
                  <Menu className="h-5 w-5" />
                </Button>
              </SheetTrigger>
              <SheetContent>
                <div className="flex flex-col gap-4 mt-8">
                  <form onSubmit={handleSearch}>
                    <Input
                      placeholder="ค้นหาอีเวนต์..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                    />
                  </form>
                  <Link to="/events" className="py-2 text-lg">อีเวนต์ทั้งหมด</Link>
                  {isAuthenticated ? (
                    <>
                      <Link to="/account" className="py-2 text-lg">โปรไฟล์</Link>
                      <Link to="/account/orders" className="py-2 text-lg">ประวัติการสั่งซื้อ</Link>
                      <Link to="/account/tickets" className="py-2 text-lg">บัตรของฉัน</Link>
                      {user?.role === 'admin' && (
                        <Link to="/admin" className="py-2 text-lg">Admin</Link>
                      )}
                      <Button variant="destructive" onClick={logout}>ออกจากระบบ</Button>
                    </>
                  ) : (
                    <Button onClick={() => setShowAuth(true)}>เข้าสู่ระบบ</Button>
                  )}
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </nav>

      <AuthModal open={showAuth} onClose={() => setShowAuth(false)} />
    </>
  )
}
