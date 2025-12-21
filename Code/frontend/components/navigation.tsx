"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { useRouter, usePathname } from "next/navigation"
import { Home, Building2, Map, ClipboardList, User, Heart, LogOut } from "lucide-react"
import { API_BASE_URL } from "@/lib/api-config"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"

export function Navigation() {
  const router = useRouter()
  const pathname = usePathname()
  const [user, setUser] = useState<{ email: string; name: string; role?: string } | null>(null)
  const [hasResults, setHasResults] = useState(false)
  const [agent, setAgent] = useState<{ email: string; name: string } | null>(null)

  // Track pathname changes - store PREVIOUS pathname before navigating
  useEffect(() => {
    // On mount, clear previous pathname
    if (!sessionStorage.getItem('current-page')) {
      sessionStorage.removeItem('previous-pathname')
    }
    
    // Update pathname tracking BEFORE the user navigates
    return () => {
      // This cleanup runs BEFORE the next component mounts
      if (pathname) {
        console.log('🧭 Navigation cleanup: Storing previous pathname:', pathname)
        sessionStorage.setItem('previous-pathname', pathname)
      }
    }
  }, [pathname])

  useEffect(() => {
    // Check if scored properties exist
    const checkResults = () => {
      const stored = localStorage.getItem("scoredProperties")
      setHasResults(!!stored)
    }
    checkResults()
    
    // Listen for storage changes to update results availability
    window.addEventListener("storage", checkResults)
    const interval = setInterval(checkResults, 1000) // Check every second for local changes
    
    return () => {
      window.removeEventListener("storage", checkResults)
      clearInterval(interval)
    }
  }, [])

  useEffect(() => {
    // Set user/agent from localStorage on mount
    const storedUser = localStorage.getItem("user")
    const storedAgent = localStorage.getItem("agent")
    if (storedAgent) {
      setAgent(JSON.parse(storedAgent))
      setUser(null)
    } else if (storedUser) {
      setUser(JSON.parse(storedUser))
      setAgent(null)
    } else {
      setUser(null)
      setAgent(null)
    }
    // Listen for login/logout in other tabs/windows
    const syncAuth = () => {
      const u = localStorage.getItem("user")
      const a = localStorage.getItem("agent")
      if (a) {
        setAgent(JSON.parse(a))
        setUser(null)
      } else if (u) {
        setUser(JSON.parse(u))
        setAgent(null)
      } else {
        setUser(null)
        setAgent(null)
      }
    }
    window.addEventListener("storage", syncAuth)
    // Listen for local login/logout in this tab
    const origSetItem = localStorage.setItem
    localStorage.setItem = function(key: string, value: string) {
      origSetItem.call(this, key, value)
      if (key === "user" || key === "agent") {
        syncAuth()
      }
    }
    return () => {
      window.removeEventListener("storage", syncAuth)
      localStorage.setItem = origSetItem
    }
  }, [])

  const handleLogout = async () => {
    try {
      await fetch(`${API_BASE_URL}/api/auth/logout`, { method: 'POST', credentials: 'include' })
    } catch {}
    localStorage.removeItem("user")
    localStorage.removeItem("token")
    localStorage.removeItem("agent")
    setUser(null)
    setAgent(null)
    window.location.href = "/login"
  }

  const handleProtectedLink = (e: React.MouseEvent, path: string) => {
    if (!user) {
      e.preventDefault()
      router.push("/login")
    }
  }

  // Helper function to check if a path is active
  const isActive = (path: string) => {
    if (path === "/") {
      return pathname === "/"
    }
    return pathname?.startsWith(path)
  }

  return (
    <nav className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto flex h-16 items-center justify-between px-4 md:px-6">
        <Link href={agent ? "/agent-dashboard" : "/"} className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary">
            <Building2 className="h-5 w-5 text-primary-foreground" />
          </div>
          <span className="text-xl font-bold text-foreground">HomeCast</span>
        </Link>

        {/* Agent navigation tabs */}
        {agent ? (
          <div className="hidden items-center gap-8 md:flex">
            <Link href="/agent-dashboard" className={`flex items-center gap-2 text-sm font-medium transition-colors hover:text-primary ${isActive("/agent-dashboard") ? "text-primary font-semibold" : "text-muted-foreground"}`}><Home className="h-4 w-4" />Home</Link>
            <Link href="/agent-dashboard/properties" className={`flex items-center gap-2 text-sm font-medium transition-colors hover:text-primary ${isActive("/agent-dashboard/properties") ? "text-primary font-semibold" : "text-muted-foreground"}`}><Building2 className="h-4 w-4" />Properties</Link>
            <Link href="/agent-dashboard/my-listings" className={`flex items-center gap-2 text-sm font-medium transition-colors hover:text-primary ${isActive("/agent-dashboard/my-listings") ? "text-primary font-semibold" : "text-muted-foreground"}`}><ClipboardList className="h-4 w-4" />My Listings</Link>
            <Link href="/agent-dashboard/create-listing" className="flex items-center gap-2 text-sm font-medium px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors">
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="12" y1="5" x2="12" y2="19"></line>
                <line x1="5" y1="12" x2="19" y2="12"></line>
              </svg>
              Create Listing
            </Link>
          </div>
        ) : (
          <div className="hidden items-center gap-8 md:flex">
            <Link
              href="/"
              className={`flex items-center gap-2 text-sm font-medium transition-colors hover:text-primary ${
                isActive("/") && !isActive("/properties") && !isActive("/map") && !isActive("/survey")
                  ? "text-primary font-semibold" 
                  : "text-muted-foreground"
              }`}
            >
              <Home className="h-4 w-4" />
              Home
            </Link>
            <Link
              href="/properties"
              className={`flex items-center gap-2 text-sm font-medium transition-colors hover:text-primary ${
                isActive("/properties") 
                  ? "text-primary font-semibold" 
                  : "text-muted-foreground"
              }`}
            >
              <Building2 className="h-4 w-4" />
              Properties
            </Link>
            <Link
              href="/map"
              className={`flex items-center gap-2 text-sm font-medium transition-colors hover:text-primary ${
                isActive("/map") 
                  ? "text-primary font-semibold" 
                  : "text-muted-foreground"
              }`}
            >
              <Map className="h-4 w-4" />
              Map
            </Link>
            <Link
              href="/survey"
              onClick={(e) => handleProtectedLink(e, "/survey")}
              className={`flex items-center gap-2 text-sm font-medium transition-colors hover:text-primary ${
                isActive("/survey") && !pathname?.includes("/results")
                  ? "text-primary font-semibold" 
                  : "text-muted-foreground"
              }`}
            >
              <ClipboardList className="h-4 w-4" />
              Survey
            </Link>
            {hasResults && (
              <Link
                href="/survey/results"
                onClick={(e) => handleProtectedLink(e, "/survey/results")}
                className={`flex items-center gap-2 text-sm font-medium transition-colors hover:text-primary ${
                  pathname?.includes("/results")
                    ? "text-primary font-semibold" 
                    : "text-muted-foreground"
                }`}
              >
                <Heart className="h-4 w-4" />
                My Matches
              </Link>
            )}
          </div>
        )}

        <div className="flex items-center gap-3">
          {agent ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button type="button" className="flex items-center gap-2 focus:outline-none">
                  <Avatar className="h-8 w-8">
                    <AvatarFallback className="bg-primary text-primary-foreground text-sm">
                      {(agent?.name?.charAt?.(0)?.toUpperCase?.() || "A")}
                    </AvatarFallback>
                  </Avatar>
                  <span className="hidden md:inline-block text-sm font-medium">{agent?.name || "Agent"}</span>
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuLabel>Agent Profile</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link href="/agent-dashboard/profile">Profile</Link>
                </DropdownMenuItem>
                <DropdownMenuItem onClick={handleLogout} className="text-red-600">Logout</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : user ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button type="button" className="flex items-center gap-2 focus:outline-none">
                  <Avatar className="h-8 w-8">
                    <AvatarFallback className="bg-primary text-primary-foreground text-sm">
                      {user.name.charAt(0).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <span className="hidden md:inline-block text-sm font-medium">{user.name}</span>
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuLabel>User Profile</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link href="/profile">Profile</Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link href="/favourites">Favourites</Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleLogout} className="text-red-600">Logout</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <>
              <Button variant="ghost" size="sm" className="hidden md:inline-flex" asChild>
                <Link href="/login">Sign In</Link>
              </Button>
              <Button size="sm" className="bg-primary text-primary-foreground hover:bg-primary/90" asChild>
                <Link href="/signup">Get Started</Link>
              </Button>
              <Button size="sm" className="bg-purple-600 text-white hover:bg-purple-700 ml-2" asChild>
                <Link href="/agent-login">Agent Login</Link>
              </Button>
            </>
          )}
        </div>
      </div>
    </nav>
  )
}
