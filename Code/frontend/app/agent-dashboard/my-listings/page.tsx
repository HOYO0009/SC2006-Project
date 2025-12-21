"use client"

import { useEffect } from "react"
import { Navigation } from "@/components/navigation"
import { AgentListings } from "../../../components/agent-listings"
import { Button } from "@/components/ui/button"
import { useRouter } from "next/navigation"
import { Plus } from "lucide-react"

export default function AgentMyListingsPage() {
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

  return (
    <div className="min-h-screen">
      <Navigation />
      <main className="container mx-auto px-4 py-8 md:px-6">
        <div className="mb-8 flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-foreground mb-2">My Listings</h1>
            <p className="text-muted-foreground">View and manage your property listings as an agent.</p>
          </div>
          <Button 
            size="lg"
            onClick={() => router.push('/agent-dashboard/create-listing')}
            className="gap-2"
          >
            <Plus className="h-5 w-5" />
            Create New Listing
          </Button>
        </div>
        <AgentListings />
      </main>
    </div>
  )
}
