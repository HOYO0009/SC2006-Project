import { Navigation } from "@/components/navigation"
import { PropertyListings } from "@/components/property-listings"

// Disable caching for this page
export const dynamic = 'force-dynamic'
export const revalidate = 0

export default function AgentPropertiesPage() {
  return (
    <div className="min-h-screen">
      <Navigation />
      <main className="container mx-auto px-4 py-8 md:px-6">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2">Property Listings</h1>
          <p className="text-muted-foreground">Browse our collection of premium properties in Singapore</p>
        </div>
        <PropertyListings />
      </main>
    </div>
  )
}
