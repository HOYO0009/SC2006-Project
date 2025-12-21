"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { Navigation } from "@/components/navigation"
import { CreateListingForm } from "@/components/create-listing-form"

export default function CreateListingPage() {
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
    <div className="min-h-screen bg-background">
      <Navigation />
      <div className="w-full flex flex-col items-center px-4 py-12">
        <div className="w-full max-w-4xl">
          <h1 className="text-4xl font-bold mb-8">Create New Property Listing</h1>
          <CreateListingForm />
        </div>
      </div>
    </div>
  )
}
