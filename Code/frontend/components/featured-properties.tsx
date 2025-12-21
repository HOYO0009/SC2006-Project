"use client"

import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { MapPin, Bed, Bath, Maximize, Heart } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useFavourites } from "@/hooks/use-favourites"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { API_BASE_URL } from "@/lib/api-config"

export function FeaturedProperties() {
  const [properties, setProperties] = useState<any[]>([])
  const router = useRouter()
  const { isFavourite, toggleFavourite, isLoggedIn } = useFavourites()

  useEffect(() => {
    fetch(`${API_BASE_URL}/api/properties?limit=200`)
      .then((res) => res.json())
      .then((data) => {
        let all = data.properties || []
        // Shuffle the array for better diversity
        for (let i = all.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1))
          ;[all[i], all[j]] = [all[j], all[i]]
        }
        // Pick first 6 after shuffle
        setProperties(all.slice(0, 6))
      })
  }, [])

  return (
    <section className="py-16 md:py-20">
      <div className="container mx-auto px-4 md:px-6">
        <div className="mb-10 flex items-end justify-between">
          <div>
            <h2 className="mb-2 text-3xl font-bold tracking-tight text-foreground md:text-4xl">Featured Properties</h2>
            <p className="text-muted-foreground">Handpicked properties just for you</p>
          </div>
        </div>
        <div className="relative">
          <div className="no-scrollbar flex gap-6 overflow-x-auto pb-4 md:grid md:grid-cols-2 md:overflow-visible lg:grid-cols-3">
            {properties.map((property: any, idx: number) => {
              const propertyId = property._id || property.id || idx
              return (
                <Card
                  key={propertyId}
                  className="group min-w-[300px] flex-shrink-0 overflow-hidden transition-all hover:shadow-xl md:min-w-0 relative cursor-pointer"
                  onClick={() => router.push(`/properties/${propertyId}`)}
                >
                  <button
                    onClick={(e) => {
                      e.stopPropagation()
                      if (!isLoggedIn()) {
                        router.push('/login')
                      } else {
                        toggleFavourite(propertyId.toString())
                      }
                    }}
                    className="absolute top-3 right-3 z-10 p-2 rounded-full bg-white/80 hover:bg-white transition-colors shadow-md"
                    aria-label="Toggle favourite"
                  >
                    <Heart className={`h-5 w-5 ${isFavourite(propertyId.toString()) ? 'fill-red-500 text-red-500' : 'text-muted-foreground'}`} />
                  </button>
                  <div className="relative aspect-[4/3] overflow-hidden">
                    <img
                      src={"/luxury-apartment-building.png"}
                      alt="Property thumbnail"
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-110"
                    />
                  </div>
                  <CardContent className="p-5">
                    <div className="mb-3 flex items-start justify-between">
                      <div>
                        <h3 className="mb-1 text-lg font-semibold text-card-foreground">{`${property.block || ""} ${property.street_name || ""} (${property.town?.toUpperCase() || ""})`}</h3>
                        <div className="flex items-center gap-1 text-sm text-muted-foreground">
                          <MapPin className="h-3.5 w-3.5" />
                          {property.town}
                        </div>
                      </div>
                      <p className="text-xl font-bold text-primary">${Number(property.price || property.resale_price)?.toLocaleString("en-SG")}</p>
                    </div>
                    <div className="flex items-center gap-4 border-t border-border pt-3 text-sm text-muted-foreground">
                      <div className="flex items-center gap-1.5">
                        <Bed className="h-4 w-4" />
                        <span>{property.flat_type}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Maximize className="h-4 w-4" />
                        <span>{property.floor_area_sqm} sqm</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}
