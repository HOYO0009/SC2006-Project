"use client"

import { useEffect } from "react"
import { ScoredPropertyListings } from "@/components/scored-property-listings"
import { Navigation } from "@/components/navigation"
import { Button } from "@/components/ui/button"
import { useRouter } from "next/navigation"
import { RotateCcw } from "lucide-react"

export default function SurveyResultsPage() {
  const router = useRouter()

  useEffect(() => {
    // Check if user is logged in
    const user = localStorage.getItem("user")
    if (!user) {
      router.push("/login")
    }
  }, [router])

  const handleResubmit = () => {
    localStorage.removeItem("scoredProperties")
    localStorage.removeItem("scoredPropertiesPage")
    router.push("/survey")
  }

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      <div className="container mx-auto px-4 py-8">
        <div className="mb-6 flex justify-center">
          <Button
            onClick={handleResubmit}
            variant="outline"
            size="lg"
            className="gap-2"
          >
            <RotateCcw className="h-5 w-5" />
            Resubmit Survey
          </Button>
        </div>
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground">Your Personalized Property Matches</h1>
          <p className="mt-2 text-muted-foreground">
            Properties ranked by how well they match your preferences (out of 10 points)
          </p>
        </div>
        <ScoredPropertyListings />
      </div>
    </div>
  )
}
