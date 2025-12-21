"use client"

import { useRouter } from "next/navigation"
import { Bed, Bath, Maximize2, Heart } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { useFavourites } from "@/hooks/use-favourites"
import { useEffect, useRef, useMemo, useCallback } from "react"

interface Property {
  id: number
  block: string
  street_name: string
  town: string
  flat_type: string
  floor_area_sqm: number
  storey_range: string
  resale_price: number
  remaining_lease: string
  latitude: number
  longitude: number
}

type PropertySidebarProps = {
  properties: Property[]
  selectedProperty: Property | null
  onPropertySelect: (property: Property | null) => void
  loading: boolean
}

function getBedrooms(flatType: string) {
  const match = /([0-9]+)/.exec(flatType || "")
  return match ? match[1] : "-"
}

function getBathrooms(flatType: string) {
  if (!flatType) return "-"
  if (/1 ROOM|2 ROOM/i.test(flatType)) return "1"
  return "2"
}

export function PropertySidebar({
  properties,
  selectedProperty,
  onPropertySelect,
  loading,
}: PropertySidebarProps) {
  const router = useRouter()
  const { isFavourite, toggleFavourite, isLoggedIn } = useFavourites()
  const scrollContainerRef = useRef<HTMLDivElement>(null)

  // Reorder properties to put selected property at the top
  const orderedProperties = useMemo(() => {
    if (!selectedProperty) return properties
    
    const selectedIndex = properties.findIndex(p => p.id === selectedProperty.id)
    if (selectedIndex === -1) return properties
    
    // Move selected property to the top
    return [
      properties[selectedIndex],
      ...properties.slice(0, selectedIndex),
      ...properties.slice(selectedIndex + 1)
    ]
  }, [properties, selectedProperty])

  // Scroll to top when selected property changes
  useEffect(() => {
    if (selectedProperty && scrollContainerRef.current) {
      scrollContainerRef.current.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }, [selectedProperty])

  // Memoized click handler for cards
  const handleCardClick = useCallback((property: Property) => {
    router.push(`/properties/${property.id}`)
  }, [router])

  // Memoized favorite toggle handler
  const handleFavoriteClick = useCallback((e: React.MouseEvent, propertyId: number) => {
    e.stopPropagation()
    if (!isLoggedIn()) {
      router.push('/login')
    } else {
      toggleFavourite(propertyId.toString())
    }
  }, [isLoggedIn, router, toggleFavourite])

  return (
    <aside className="w-[420px] flex-col border-l bg-background flex h-screen flex-shrink-0">
      <div className="border-b px-7 py-4 flex-shrink-0">
        <h2 className="text-base font-semibold">Properties in View</h2>
        <p className="text-xs text-muted-foreground mt-1">
          {loading ? "Loading..." : `${properties.length} ${properties.length === 1 ? "property" : "properties"} found`}
        </p>
      </div>

      {/* Property List */}
      <div 
        ref={scrollContainerRef}
        className="flex-1 overflow-y-auto overflow-x-hidden"
        style={{ scrollbarGutter: 'stable' }}
      >
        <div className="pl-7 pr-10 py-3 space-y-2.5">
          {orderedProperties.map((property) => (
            <Card
              key={property.id}
              className={`cursor-pointer overflow-hidden transition-shadow hover:shadow-md ${
                selectedProperty?.id === property.id ? "ring-2 ring-primary shadow-lg" : ""
              }`}
              onClick={() => handleCardClick(property)}
            >
              <div className="flex gap-3 p-3">
                <img
                  src="/luxury-apartment-building.png"
                  alt="Property"
                  className="h-20 w-24 rounded object-cover flex-shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-sm leading-tight truncate">
                        {property.block} {property.street_name}
                      </h3>
                      <p className="text-xs text-muted-foreground truncate">{property.town.toUpperCase()}</p>
                    </div>
                    <Button
                      size="icon"
                      variant="ghost"
                      className="h-7 w-7 shrink-0"
                      onClick={(e) => handleFavoriteClick(e, property.id)}
                    >
                      <Heart
                        className={`h-4 w-4 ${
                          isFavourite(property.id.toString()) ? "fill-red-500 text-red-500" : ""
                        }`}
                      />
                    </Button>
                  </div>
                  <p className="mt-1 text-base font-bold text-primary">
                    ${property.resale_price.toLocaleString("en-SG")}
                  </p>
                  <div className="mt-1.5 flex gap-3 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <Bed className="h-3 w-3" />
                      {getBedrooms(property.flat_type)}
                    </span>
                    <span className="flex items-center gap-1">
                      <Bath className="h-3 w-3" />
                      {getBathrooms(property.flat_type)}
                    </span>
                    <span className="flex items-center gap-1">
                      <Maximize2 className="h-3 w-3" />
                      {property.floor_area_sqm}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground truncate">
                    {property.flat_type}
                  </p>
                </div>
              </div>
            </Card>
          ))}
          
          {!loading && properties.length === 0 && (
            <div className="text-center py-8 text-muted-foreground">
              <p>No properties found in this area.</p>
              <p className="text-sm mt-2">Try zooming out or panning the map.</p>
            </div>
          )}
        </div>
      </div>
    </aside>
  )
}
