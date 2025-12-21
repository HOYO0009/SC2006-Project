
import { Navigation } from "@/components/navigation"
import { SearchSection } from "@/components/search-section"
import { FeaturedProperties } from "@/components/featured-properties"

export default function HomePage({ hideNavigation = false, agentMode = false }: { hideNavigation?: boolean, agentMode?: boolean }) {
  return (
    <div className="min-h-screen">
      {!hideNavigation && <Navigation />}
      <main>
        <SearchSection agentMode={agentMode} />
        {!agentMode && <FeaturedProperties />}
      </main>
    </div>
  )
}
