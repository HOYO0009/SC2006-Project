"use client"

import Link from "next/link"
import { useEffect, useState, useRef } from "react"
import { useRouter } from "next/navigation"
import { Heart, Bed, Bath, Maximize, Star } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { useFavourites } from "@/hooks/use-favourites"

export function ScoredPropertyListings() {
  const [scoredProperties, setScoredProperties] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [currentPage, setCurrentPage] = useState(1)
  const [isInitialized, setIsInitialized] = useState(false)
  const hasRestoredPage = useRef(false)
  const ITEMS_PER_PAGE = 50
  const router = useRouter()
  const { toggleFavourite, isFavourite, isLoggedIn } = useFavourites()

  // Calculate pagination
  const totalPages = Math.ceil(scoredProperties.length / ITEMS_PER_PAGE)
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE
  const endIndex = startIndex + ITEMS_PER_PAGE
  const properties = scoredProperties.slice(startIndex, endIndex)

  // Load scored properties and restore page ONCE
  useEffect(() => {
    if (!hasRestoredPage.current) {
      const stored = localStorage.getItem("scoredProperties")
      const storedPage = localStorage.getItem("scoredPropertiesPage")
      
      if (stored) {
        try {
          const parsed = JSON.parse(stored)
          setScoredProperties(parsed)
          
          // Get the previous pathname that was stored BEFORE navigating here
          const previousPathname = sessionStorage.getItem('previous-pathname')
          
          console.log('📖 My Matches - Previous pathname:', previousPathname, 'Saved page:', storedPage)
          
          // If previous page was NOT a property detail page from results, reset to page 1
          if (previousPathname && !previousPathname.startsWith('/properties/')) {
            console.log('🔄 Coming from non-property page, resetting to page 1')
            setCurrentPage(1)
          }
          // Otherwise restore saved page (coming back from property detail)
          else if (storedPage) {
            const pageNum = parseInt(storedPage)
            if (!isNaN(pageNum) && pageNum > 0) {
              console.log('✅ Restoring scored properties page:', pageNum)
              setCurrentPage(pageNum)
            }
          }
        } catch (err) {
          console.error("Failed to parse scored properties:", err)
        }
      } else {
        router.push("/survey")
      }
      setLoading(false)
      hasRestoredPage.current = true
      setIsInitialized(true)
    }
  }, [router])

  // Save page whenever it changes
  useEffect(() => {
    if (isInitialized && currentPage > 0) {
      console.log('💾 Saving scored properties page:', currentPage)
      localStorage.setItem("scoredPropertiesPage", currentPage.toString())
    }
  }, [currentPage, isInitialized])

  // Scroll to top when page changes
  useEffect(() => {
    if (isInitialized) {
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }, [currentPage, isInitialized])

  const PaginationControls = () => {
    const maxVisiblePages = 7
    const pages: (number | string)[] = []
    
    if (totalPages <= maxVisiblePages) {
      for (let i = 1; i <= totalPages; i++) pages.push(i)
    } else {
      if (currentPage <= 4) {
        for (let i = 1; i <= 5; i++) pages.push(i)
        pages.push('...')
        pages.push(totalPages)
      } else if (currentPage >= totalPages - 3) {
        pages.push(1)
        pages.push('...')
        for (let i = totalPages - 4; i <= totalPages; i++) pages.push(i)
      } else {
        pages.push(1)
        pages.push('...')
        for (let i = currentPage - 1; i <= currentPage + 1; i++) pages.push(i)
        pages.push('...')
        pages.push(totalPages)
      }
    }

    return (
      <div className="flex items-center justify-center gap-2 my-6">
        <Button
          variant="outline"
          size="sm"
          onClick={() => setCurrentPage(1)}
          disabled={currentPage === 1}
        >
          First
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={() => setCurrentPage(currentPage - 1)}
          disabled={currentPage === 1}
        >
          Previous
        </Button>
        {pages.map((page, idx) =>
          typeof page === 'number' ? (
            <Button
              key={idx}
              variant={currentPage === page ? 'default' : 'outline'}
              size="sm"
              onClick={() => setCurrentPage(page)}
            >
              {page}
            </Button>
          ) : (
            <span key={idx} className="px-2">
              {page}
            </span>
          )
        )}
        <Button
          variant="outline"
          size="sm"
          onClick={() => setCurrentPage(currentPage + 1)}
          disabled={currentPage === totalPages}
        >
          Next
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={() => setCurrentPage(totalPages)}
          disabled={currentPage === totalPages}
        >
          Last
        </Button>
      </div>
    )
  }

  if (loading) return <div>Loading your personalized matches...</div>
  if (scoredProperties.length === 0) return <div>No matching properties found. Please try adjusting your preferences.</div>

  function getField(obj: any, keys: string[]) {
    for (const k of keys) {
      if (obj[k] !== undefined) return obj[k]
    }
    return "-"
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

  function getScoreColor(score: number) {
    if (score >= 8) return "text-green-600 bg-green-50"
    if (score >= 6) return "text-blue-600 bg-blue-50"
    if (score >= 4) return "text-yellow-600 bg-yellow-50"
    return "text-orange-600 bg-orange-50"
  }

  function getScoreBarColor(score: number) {
    if (score >= 0.8) return "bg-green-500"
    if (score >= 0.6) return "bg-blue-500"
    if (score >= 0.4) return "bg-yellow-500"
    return "bg-orange-500"
  }

  return (
    <>
      {/* Top Pagination */}
      <PaginationControls />
      
      {/* Page Info */}
      <div className="text-center mb-4 text-sm text-muted-foreground">
        Showing {startIndex + 1} - {Math.min(endIndex, scoredProperties.length)} of {scoredProperties.length} properties
      </div>

      <div className="flex flex-col gap-6">
        {properties.map((property: any, idx: number) => {
          const displayIndex = startIndex + idx
          const breakdown = property.scoreBreakdown || {}
          
          return (
            <Card key={property._id || property.id || idx} className="group hover:shadow-lg transition-shadow">
              <div className="flex flex-row items-center justify-between p-6 gap-6">
                {/* Left Section - Property Details */}
                <div className="flex-1 flex flex-col gap-3">
                  <Link 
                    href={`/properties/${property.originalIndex !== undefined ? property.originalIndex : displayIndex}`}
                  >
                    <h3 className="font-semibold text-xl text-foreground group-hover:text-primary transition-colors line-clamp-1">
                      {`${getField(property, ["block"])} ${getField(property, ["street_name"])} (${getField(property, ["town"]).toUpperCase()})`}
                    </h3>
                  </Link>
                  <div className="text-xs text-muted-foreground">{getField(property, ["storey_range"])} | {getField(property, ["remaining_lease"])} lease</div>
                  <div className="flex items-center gap-4 text-sm text-muted-foreground">
                    <div className="flex items-center gap-1">
                      <Bed className="h-4 w-4" />
                      <span>{getBedrooms(getField(property, ["flat_type"]))} </span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Bath className="h-4 w-4" />
                      <span>{getBathrooms(getField(property, ["flat_type"]))} </span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Maximize className="h-4 w-4" />
                      <span>{getField(property, ["floor_area_sqm"])} sqm</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-4 mt-2">
                    <span className="text-2xl font-bold text-foreground">${Number(getField(property, ["price", "resale_price"]))?.toLocaleString("en-SG")}</span>
                    <Badge variant="secondary">{getField(property, ["flat_type"])} </Badge>
                  </div>
                </div>

                {/* Middle Section - Score Breakdown */}
                <div className="flex-shrink-0 w-80">
                  <div className="text-xs font-semibold text-muted-foreground mb-3 uppercase tracking-wide">Match Score Breakdown</div>
                  <div className="space-y-3">
                    {/* Price Score */}
                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-muted-foreground">Budget Match</span>
                        <span className="font-medium">{((breakdown.priceScore || 0) * 2.5).toFixed(1)}/2.5</span>
                      </div>
                      <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                        <div 
                          className={`h-full ${getScoreBarColor(breakdown.priceScore || 0)} transition-all`}
                          style={{ width: `${(breakdown.priceScore || 0) * 100}%` }}
                        />
                      </div>
                    </div>

                    {/* Location Score */}
                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-muted-foreground">Location</span>
                        <span className="font-medium">{((breakdown.locationScore || 0) * 2.5).toFixed(1)}/2.5</span>
                      </div>
                      <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                        <div 
                          className={`h-full ${getScoreBarColor(breakdown.locationScore || 0)} transition-all`}
                          style={{ width: `${(breakdown.locationScore || 0) * 100}%` }}
                        />
                      </div>
                    </div>

                    {/* Type Score */}
                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-muted-foreground">Property Type</span>
                        <span className="font-medium">{((breakdown.typeScore || 0) * 1.5).toFixed(1)}/1.5</span>
                      </div>
                      <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                        <div 
                          className={`h-full ${getScoreBarColor(breakdown.typeScore || 0)} transition-all`}
                          style={{ width: `${(breakdown.typeScore || 0) * 100}%` }}
                        />
                      </div>
                    </div>

                    {/* Bedroom Score */}
                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-muted-foreground">Bedrooms</span>
                        <span className="font-medium">{((breakdown.bedroomScore || 0) * 1.5).toFixed(1)}/1.5</span>
                      </div>
                      <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                        <div 
                          className={`h-full ${getScoreBarColor(breakdown.bedroomScore || 0)} transition-all`}
                          style={{ width: `${(breakdown.bedroomScore || 0) * 100}%` }}
                        />
                      </div>
                    </div>

                    {/* Amenities Score */}
                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-muted-foreground">Amenities Importance</span>
                        <span className="font-medium">{((breakdown.amenitiesScore || 0) * 2.0).toFixed(1)}/2.0</span>
                      </div>
                      <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                        <div 
                          className={`h-full ${getScoreBarColor(breakdown.amenitiesScore || 0)} transition-all`}
                          style={{ width: `${(breakdown.amenitiesScore || 0) * 100}%` }}
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Right Section - Overall Score and Image */}
                <div className="flex-shrink-0 flex flex-col items-center gap-4" style={{ width: 200 }}>
                  <div className={`flex items-center gap-2 px-6 py-4 rounded-lg font-bold ${getScoreColor(property.score)} w-full justify-center`}>
                    <Star className="h-6 w-6 fill-current" />
                    <span className="text-2xl">{property.score.toFixed(2)}/10</span>
                  </div>
                  <Link 
                    href={`/properties/${property.originalIndex !== undefined ? property.originalIndex : displayIndex}`}
                    className="w-full"
                  >
                    <img
                      src={"/luxury-apartment-building.png"}
                      alt="Property thumbnail"
                      className="object-cover rounded-lg w-full"
                      style={{ height: 150 }}
                    />
                  </Link>
                  <Button
                    onClick={(e) => {
                      e.stopPropagation()
                      if (!isLoggedIn()) {
                        router.push('/login')
                      } else {
                        toggleFavourite((property.originalIndex !== undefined ? property.originalIndex : displayIndex).toString())
                      }
                    }}
                    variant={isFavourite((property.originalIndex !== undefined ? property.originalIndex : displayIndex).toString()) ? "default" : "outline"}
                    className={`w-full gap-2 ${
                      isFavourite((property.originalIndex !== undefined ? property.originalIndex : displayIndex).toString())
                        ? ''
                        : 'bg-amber-50 hover:bg-amber-100 text-amber-900 border-amber-200'
                    }`}
                    size="sm"
                  >
                    <Heart className={`h-4 w-4 ${isFavourite((property.originalIndex !== undefined ? property.originalIndex : displayIndex).toString()) ? 'fill-current' : ''}`} />
                    {isFavourite((property.originalIndex !== undefined ? property.originalIndex : displayIndex).toString()) ? 'Remove from Favourites' : 'Add to Favourites'}
                  </Button>
                </div>
              </div>
            </Card>
          )
        })}
      </div>

      {/* Bottom Pagination */}
      <PaginationControls />
    </>
  )
}
