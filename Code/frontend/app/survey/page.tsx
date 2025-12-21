"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { Navigation } from "@/components/navigation"
import { SurveyForm } from "@/components/survey-form"

export default function SurveyPage() {
  const router = useRouter()

  useEffect(() => {
    // Check if user is logged in
    const user = localStorage.getItem("user")
    if (!user) {
      router.push("/login")
    }
  }, [router])

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      <main className="container mx-auto px-4 py-8 md:py-12">
        <div className="mx-auto max-w-4xl">
          <div className="mb-8 text-center">
            <h1 className="mb-3 text-balance text-4xl font-bold tracking-tight text-foreground md:text-5xl">
              Property Preference Survey
            </h1>
            <p className="text-pretty text-lg text-muted-foreground">
              Help us find your perfect home by sharing your preferences
            </p>
          </div>
          <SurveyForm />
        </div>
      </main>
    </div>
  )
}
