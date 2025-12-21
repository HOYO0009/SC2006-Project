import { Navigation } from "@/components/navigation"
import { MapView } from "@/components/map-view"

export default function MapPage() {
  return (
    <div className="flex h-screen flex-col overflow-hidden">
      <Navigation />
      <MapView />
    </div>
  )
}
