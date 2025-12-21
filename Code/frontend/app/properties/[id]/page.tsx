import { Navigation } from "@/components/navigation"
import { PropertyDetails } from "@/components/property-details"

// Disable caching for this page
export const dynamic = 'force-dynamic'
export const revalidate = 0

export default function PropertyDetailPage({ params }: { params: { id: string } }) {
  return (
    <div className="min-h-screen">
      <Navigation />
      <PropertyDetails propertyId={params.id} />
    </div>
  )
}
