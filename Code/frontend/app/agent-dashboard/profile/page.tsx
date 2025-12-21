"use client"
import { Navigation } from "@/components/navigation"

export default function AgentProfilePage() {
  return (
    <div className="min-h-screen">
      <Navigation />
      <main className="container mx-auto px-4 py-8 md:px-6">
        <h1 className="text-3xl font-bold mb-4">Agent Profile</h1>
        <p className="text-muted-foreground mb-6">View and manage your agent account details here.</p>
        {/* Add agent details and edit form here if needed */}
        <div className="bg-card p-6 rounded-lg shadow">
          <div className="font-semibold mb-2">Name:</div>
          <div className="mb-4">{/* TODO: Show agent name from localStorage or backend */}</div>
          <div className="font-semibold mb-2">Email:</div>
          <div>{/* TODO: Show agent email from localStorage or backend */}</div>
        </div>
      </main>
    </div>
  )
}
