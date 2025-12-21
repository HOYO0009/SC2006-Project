"use client"
import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Navigation } from "@/components/navigation"
import Home from "@/app/page"
import PropertiesPage from "@/app/properties/page"
import MapPage from "@/app/map/page"
import AgentMyListingsPage from "@/app/agent-dashboard/my-listings/page"

const TABS = [
  { key: "home", label: "Home" },
  { key: "properties", label: "Properties" },
  { key: "map", label: "Map" },
  { key: "my-listings", label: "My Listings" },
]

export default function AgentDashboard() {
  const [activeTab, setActiveTab] = useState("home")
  const router = useRouter()

  useEffect(() => {
    // Check if agent is logged in
    const agentData = localStorage.getItem('agent')
    const agentId = localStorage.getItem('agentId')
    
    if (!agentData || !agentId) {
      // Redirect to agent login if not logged in
      router.push('/agent-login')
    }
  }, [router])

  return <Home hideNavigation={false} agentMode={true} />
}
