import { Navigation } from "@/components/navigation"
import { FavouritesContent } from "@/components/favourites-content"

export default function FavouritesPage() {
  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      <main className="container mx-auto px-4 py-8 pt-24">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-foreground mb-2">My Favourites</h1>
          <p className="text-muted-foreground">Properties you've saved for later</p>
        </div>
        <FavouritesContent />
      </main>
    </div>
  )
}
