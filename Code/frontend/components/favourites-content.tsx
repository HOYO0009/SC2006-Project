"use client"

import Link from "next/link"
import { Heart, MapPin, Bed, Bath, Maximize, Home } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { useFavourites } from "@/hooks/use-favourites"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { getField, getBedrooms, getBathrooms } from "@/lib/property-utils"
import { API_BASE_URL } from "@/lib/api-config"

export function FavouritesContent() {
  const router = useRouter()
  const { favourites, isFavourite, toggleFavourite, isLoggedIn } = useFavourites()
  const [allProperties, setAllProperties] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  // Redirect to login if not logged in
  useEffect(() => {
    if (!isLoggedIn()) {
      router.push('/login')
    }
  }, [isLoggedIn, router])

  // Fetch all properties
  useEffect(() => {
    fetch(`${API_BASE_URL}/api/properties?limit=10000`)
      .then((res) => res.json())
      .then((data) => {
        setAllProperties(data.properties || [])
        setLoading(false)
      })
      .catch(() => {
        setAllProperties([])
        setLoading(false)
      })
  }, [])

  // Filter properties to only show favourited ones
  const favouritedProperties = allProperties.filter((property, idx) => 
    isFavourite(idx.toString())
  )

  if (loading) {
    return <div className="text-center py-20">Loading your favourites...</div>
  }

  if (favouritedProperties.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <div className="mb-6 rounded-full bg-muted p-6">
          <Heart className="h-12 w-12 text-muted-foreground" />
        </div>
        <h2 className="mb-2 text-2xl font-semibold text-foreground">No favourites yet</h2>
        <p className="mb-6 text-muted-foreground max-w-md">
          Start exploring properties and save your favourites by clicking the heart icon
        </p>
        <Button asChild>
          <Link href="/properties">
            <Home className="mr-2 h-4 w-4" />
            Browse Properties
          </Link>
        </Button>
      </div>
    )
  }

  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {favouritedProperties.map((property, idx) => {
        const propertyIndex = allProperties.indexOf(property)
        return (
          <Card key={property._id || property.id || idx} className="overflow-hidden group hover:shadow-lg transition-shadow">
            <Link href={`/properties/${propertyIndex}`}>
              <div className="relative aspect-[4/3] overflow-hidden">
                <img
                  src={"/luxury-apartment-building.png"}
                  alt="Property thumbnail"
                  className="h-full w-full object-cover transition-transform group-hover:scale-105"
                />
              </div>
            </Link>
            <CardContent className="p-4">
              <div className="flex items-start justify-between mb-2">
                <Link href={`/properties/${propertyIndex}`} className="flex-1">
                  <h3 className="font-semibold text-lg text-foreground group-hover:text-primary transition-colors line-clamp-1">
                    {`${getField(property, ["block"])} ${getField(property, ["street_name"])} (${getField(property, ["town"]).toUpperCase()})`}
                  </h3>
                </Link>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 -mt-1"
                  onClick={() => toggleFavourite(propertyIndex.toString())}
                >
                  <Heart
                    className={`h-5 w-5 transition-colors ${
                      isFavourite(propertyIndex.toString()) ? "fill-red-500 text-red-500" : "text-muted-foreground hover:text-red-500"
                    }`}
                  />
                </Button>
              </div>

              <div className="flex items-center gap-1 text-muted-foreground mb-3">
                <MapPin className="h-4 w-4" />
                <span className="text-sm">{getField(property, ["town"])}</span>
              </div>

              <div className="text-xs text-muted-foreground mb-3">
                {getField(property, ["storey_range"])} | {getField(property, ["remaining_lease"])} lease
              </div>

              <div className="flex items-center gap-4 text-sm text-muted-foreground mb-4">
                <div className="flex items-center gap-1">
                  <Bed className="h-4 w-4" />
                  <span>{getBedrooms(getField(property, ["flat_type"]))}</span>
                </div>
                <div className="flex items-center gap-1">
                  <Bath className="h-4 w-4" />
                  <span>{getBathrooms(getField(property, ["flat_type"]))}</span>
                </div>
                <div className="flex items-center gap-1">
                  <Maximize className="h-4 w-4" />
                  <span>{getField(property, ["floor_area_sqm"])} sqm</span>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-2xl font-bold text-foreground">${Number(getField(property, ["price", "resale_price"]))?.toLocaleString("en-SG")}</span>
                <Badge variant="secondary">{getField(property, ["flat_type"])}</Badge>
              </div>
            </CardContent>
          </Card>
        )
      })}
    </div>
  )
}
