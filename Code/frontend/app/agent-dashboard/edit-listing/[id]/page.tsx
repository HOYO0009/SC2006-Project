"use client"

import { Navigation } from "@/components/navigation"
import { EditListingForm } from "@/components/edit-listing-form"

export default function EditListingPage({ params }: { params: { id: string } }) {
  const propertyId = parseInt(params.id)

  return (
    <div className="min-h-screen">
      <Navigation />
      <main className="container mx-auto px-4 py-8 md:px-6 max-w-4xl">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2">Edit Listing</h1>
          <p className="text-muted-foreground">Update your property listing details</p>
        </div>
        <EditListingForm propertyId={propertyId} />
      </main>
    </div>
  )
}
