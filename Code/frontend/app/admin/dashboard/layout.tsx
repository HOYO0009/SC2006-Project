"use client"

import { useEffect, useState } from "react"
import { useRouter, usePathname } from "next/navigation"
import Link from "next/link"
import { LayoutDashboard, Users, Shield } from "lucide-react"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

export default function AdminDashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const router = useRouter()
  const pathname = usePathname()
  const [admin, setAdmin] = useState<any>(null)

  useEffect(() => {
    const adminData = localStorage.getItem('admin')
    if (!adminData) {
      router.push('/admin')
      return
    }
    setAdmin(JSON.parse(adminData))
  }, [router])

  const handleLogout = () => {
    localStorage.removeItem('admin')
    router.push('/admin')
  }

  const isActive = (path: string) => {
    return pathname === path
  }

  if (!admin) {
    return null
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Top Navigation */}
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-16 items-center px-8">
          {/* Logo */}
          <Link href="/admin/dashboard" className="flex items-center gap-2 mr-8">
            <Shield className="h-6 w-6 text-purple-600" />
            <span className="font-bold text-xl">HomeCast Admin</span>
          </Link>

          {/* Navigation Links */}
          <nav className="hidden items-center gap-6 md:flex flex-1">
            <Link 
              href="/admin/dashboard" 
              className={`flex items-center gap-2 text-sm font-medium transition-colors hover:text-primary ${
                isActive("/admin/dashboard") ? "text-primary font-semibold" : "text-muted-foreground"
              }`}
            >
              <LayoutDashboard className="h-4 w-4" />
              Dashboard
            </Link>
            <Link 
              href="/admin/dashboard/users" 
              className={`flex items-center gap-2 text-sm font-medium transition-colors hover:text-primary ${
                isActive("/admin/dashboard/users") ? "text-primary font-semibold" : "text-muted-foreground"
              }`}
            >
              <Users className="h-4 w-4" />
              Users
            </Link>
          </nav>

          {/* Admin Profile */}
          <div className="flex items-center gap-3 ml-auto mr-4">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button type="button" className="flex items-center gap-2 focus:outline-none">
                  <Avatar className="h-8 w-8">
                    <AvatarFallback className="bg-purple-600 text-white text-sm">
                      {admin.name?.charAt(0)?.toUpperCase() || "A"}
                    </AvatarFallback>
                  </Avatar>
                  <span className="hidden md:inline-block text-sm font-medium">{admin.name}</span>
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuLabel>Admin Account</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleLogout} className="text-red-600">
                  Logout
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container py-6 px-8">
        {children}
      </main>
    </div>
  )
}
