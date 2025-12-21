
"use client"
import React from "react"
import { Navigation } from "@/components/navigation"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Heart, ClipboardList, LogOut, ArrowLeft } from "lucide-react"
import Link from "next/link"
import { API_BASE_URL } from "@/lib/api-config"

export default function ProfilePage() {
  const router = useRouter()
  const [user, setUser] = React.useState<{ name?: string; email?: string; phone_number?: string } | null>(null)

  React.useEffect(() => {
    const storedUser = localStorage.getItem("user")
    if (storedUser) {
      setUser(JSON.parse(storedUser))
    }
  }, [])

  const handleLogout = async () => {
    try {
      await fetch(`${API_BASE_URL}/api/auth/logout`, { method: 'POST', credentials: 'include' })
    } catch {}
    localStorage.removeItem("user")
    localStorage.removeItem("token")
    router.push("/login")
  }

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      <main className="container mx-auto px-4 py-12 md:px-6 flex flex-col items-center justify-center">
        <div className="w-full max-w-2xl mx-auto">
          <h1 className="text-3xl font-bold mb-6">My Profile</h1>
          <div className="mb-4">
            <span className="font-semibold">Name:</span> {user?.name || "-"}
          </div>
          <div className="mb-4">
            <span className="font-semibold">Email:</span> {user?.email || "-"}
          </div>
          <div className="mb-4">
            <span className="font-semibold">Phone:</span> {user?.phone_number || "-"}
          </div>
        </div>
      </main>
    </div>
  )
}
