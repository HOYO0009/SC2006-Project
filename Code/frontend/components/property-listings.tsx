"use client"

import Link from "next/link"
import { useEffect, useState, useRef } from "react"
import { useRouter, usePathname, useSearchParams } from "next/navigation"
import Image from "next/image"
import { Heart, MapPin, Bed, Bath, Maximize, ArrowUpDown } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useFavourites } from "@/hooks/use-favourites"
import { PropertyFilters, FilterValues } from "@/components/property-filters"
import { getField, getBedrooms, getBathrooms } from "@/lib/property-utils"
import { API_BASE_URL } from "@/lib/api-config"

export const properties = [
  {
    id: 1,
    title: "Luxury Waterfront Condo",
    price: "S$2,800,000",
    location: "Sentosa Cove",
    type: "Condo",
    bedrooms: 3,
    bathrooms: 3,
    area: "1,850 sqft",
    image: "/luxury-apartment-building.png",
    featured: true,
  },
  {
    id: 2,
    title: "Modern Marina Bay Apartment",
    price: "S$3,500,000",
    location: "Marina Bay",
    type: "Condo",
    bedrooms: 4,
    bathrooms: 3,
    area: "2,200 sqft",
    image: "/luxury-apartment-building.png",
    featured: true,
  },
  {
    id: 3,
    title: "Spacious Bukit Timah Bungalow",
    price: "S$5,200,000",
    location: "Bukit Timah",
    type: "Landed",
    bedrooms: 5,
    bathrooms: 4,
    area: "4,500 sqft",
    image: "/luxury-apartment-building.png",
    featured: false,
  },
  {
    id: 4,
    title: "East Coast Beachfront Condo",
    price: "S$1,950,000",
    location: "East Coast",
    type: "Condo",
    bedrooms: 2,
    bathrooms: 2,
    area: "1,200 sqft",
    image: "/luxury-apartment-building.png",
    featured: false,
  },
  {
    id: 5,
    title: "Orchard Road Penthouse",
    price: "S$6,800,000",
    location: "Orchard",
    type: "Condo",
    bedrooms: 4,
    bathrooms: 4,
    area: "3,800 sqft",
    image: "/luxury-apartment-building.png",
    featured: true,
  },
  {
    id: 6,
    title: "Tanjong Pagar Urban Loft",
    price: "S$1,450,000",
    location: "Tanjong Pagar",
    type: "Condo",
    bedrooms: 2,
    bathrooms: 2,
    area: "980 sqft",
    image: "/luxury-apartment-building.png",
    featured: false,
  },
  {
    id: 7,
    title: "Punggol Executive Condo",
    price: "S$1,280,000",
    location: "Punggol",
    type: "EC",
    bedrooms: 4,
    bathrooms: 3,
    area: "1,550 sqft",
    image: "/luxury-apartment-building.png",
    featured: false,
  },
  {
    id: 8,
    title: "Bishan HDB Maisonette",
    price: "S$850,000",
    location: "Bishan",
    type: "HDB",
    bedrooms: 5,
    bathrooms: 3,
    area: "1,650 sqft",
    image: "/luxury-apartment-building.png",
    featured: false,
  },
  {
    id: 9,
    title: "Clementi Modern HDB",
    price: "S$620,000",
    location: "Clementi",
    type: "HDB",
    bedrooms: 4,
    bathrooms: 2,
    area: "1,100 sqft",
    image: "/luxury-apartment-building.png",
    featured: false,
  },
  {
    id: 10,
    title: "Novena Medical Hub Apartment",
    price: "S$2,100,000",
    location: "Novena",
    type: "Condo",
    bedrooms: 3,
    bathrooms: 2,
    area: "1,400 sqft",
    image: "/luxury-apartment-building.png",
    featured: false,
  },
  {
    id: 11,
    title: "Jurong West Executive Apartment",
    price: "S$980,000",
    location: "Jurong West",
    type: "EC",
    bedrooms: 3,
    bathrooms: 2,
    area: "1,300 sqft",
    image: "/luxury-apartment-building.png",
    featured: false,
  },
  {
    id: 12,
    title: "Serangoon Garden Estate",
    price: "S$4,200,000",
    location: "Serangoon",
    type: "Landed",
    bedrooms: 5,
    bathrooms: 4,
    area: "3,800 sqft",
    image: "/luxury-apartment-building.png",
    featured: false,
  },
]

export function PropertyListings() {
  const [allProperties, setAllProperties] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [total, setTotal] = useState<number | null>(null)
  const [filters, setFilters] = useState<FilterValues>({
    minSize: 0,
    maxSize: 300,
    propertyTypes: [],
    minPrice: 0,
    maxPrice: 3000000,
    bedrooms: [],
  })
  const [sortBy, setSortBy] = useState<'id' | 'alphabetical' | 'price'>('id')
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc')
  const [currentPage, setCurrentPage] = useState(1)
  const [isInitialized, setIsInitialized] = useState(false)
  const ITEMS_PER_PAGE = 50
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const hasRestoredPage = useRef(false)
  const hasRestoredSort = useRef(false)
  const mountedFromRef = useRef<string | null>(null)
  const { toggleFavourite, isFavourite, isLoggedIn } = useFavourites()
  
  // Get search parameters
  const searchMrt = searchParams.get('mrt')
  const searchTown = searchParams.get('town')
  
  console.log('🔍 Search params:', { searchMrt, searchTown })

  // Calculate pagination
  const totalPages = Math.ceil(allProperties.length / ITEMS_PER_PAGE)
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE
  const endIndex = startIndex + ITEMS_PER_PAGE
  const properties = allProperties.slice(startIndex, endIndex)

  // Restore page and sort from sessionStorage ONCE when component mounts
  useEffect(() => {
    console.log('🎯 PropertyListings mounted, hasRestoredPage:', hasRestoredPage.current)
    if (!hasRestoredPage.current) {
      // Get the previous pathname that was stored BEFORE navigating here
      const previousPathname = sessionStorage.getItem('previous-pathname')
      const savedPage = sessionStorage.getItem('properties-current-page')
      const savedSortBy = sessionStorage.getItem('properties-sort-by')
      const savedSortOrder = sessionStorage.getItem('properties-sort-order')
      
      console.log('📖 Previous pathname:', previousPathname, 'Saved page:', savedPage, 'Saved sort:', savedSortBy, savedSortOrder)
      
      // If previous page was NOT a properties page, reset to page 1
      if (previousPathname && !previousPathname.startsWith('/properties')) {
        console.log('🔄 Coming from non-properties page, resetting to page 1')
        setCurrentPage(1)
        setSortBy('id')
        setSortOrder('asc')
        hasRestoredSort.current = true
      } 
      // Otherwise restore saved page and sort
      else {
        if (savedPage) {
          const pageNum = parseInt(savedPage)
          if (!isNaN(pageNum) && pageNum > 0) {
            console.log('✅ Restoring saved page:', pageNum)
            setCurrentPage(pageNum)
          }
        }
        if (savedSortBy && (savedSortBy === 'id' || savedSortBy === 'alphabetical' || savedSortBy === 'price')) {
          console.log('✅ Restoring saved sortBy:', savedSortBy)
          setSortBy(savedSortBy as 'id' | 'alphabetical' | 'price')
        }
        if (savedSortOrder && (savedSortOrder === 'asc' || savedSortOrder === 'desc')) {
          console.log('✅ Restoring saved sortOrder:', savedSortOrder)
          setSortOrder(savedSortOrder as 'asc' | 'desc')
        }
        hasRestoredSort.current = true
      }
      hasRestoredPage.current = true
      
      // Set initialized after a small delay to ensure state updates are applied
      setTimeout(() => {
        setIsInitialized(true)
      }, 0)
    } else if (!isInitialized) {
      setIsInitialized(true)
    }
  }, [])

  // Save page to sessionStorage whenever it changes
  useEffect(() => {
    if (isInitialized && currentPage > 0) {
      console.log('💾 Saving page to sessionStorage:', currentPage)
      sessionStorage.setItem('properties-current-page', currentPage.toString())
    } else {
      console.log('⏸️ Not saving yet - isInitialized:', isInitialized, 'currentPage:', currentPage)
    }
  }, [currentPage, isInitialized])

  // Save sort to sessionStorage whenever it changes
  useEffect(() => {
    if (isInitialized) {
      console.log('💾 Saving sort to sessionStorage:', sortBy, sortOrder)
      sessionStorage.setItem('properties-sort-by', sortBy)
      sessionStorage.setItem('properties-sort-order', sortOrder)
      
      // Reset to page 1 when user actively changes sort (not during restoration)
      if (hasRestoredSort.current) {
        console.log('🔄 Sort changed by user, resetting to page 1')
        setCurrentPage(1)
        sessionStorage.setItem('properties-current-page', '1')
      }
    }
  }, [sortBy, sortOrder, isInitialized])

  // Scroll to top when page changes
  useEffect(() => {
    if (isInitialized) {
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }, [currentPage, isInitialized])

  useEffect(() => {
    // Only fetch after initialization to ensure sort state is restored
    if (!isInitialized) {
      console.log('⏸️ Skipping fetch - not initialized yet')
      return
    }
    
    console.log('🔍 Fetching properties with filters and search:', { filters, searchMrt, searchTown, sortBy, sortOrder })
    setLoading(true)
    
    // Build query parameters
    const params = new URLSearchParams({
      limit: '100000',
      offset: '0',
    })
    
    // Add search parameters
    if (searchMrt) {
      params.append('mrt', searchMrt)
      console.log('🚇 Searching by MRT:', searchMrt)
    }
    if (searchTown) {
      params.append('town', searchTown)
      console.log('🏘️ Searching by Town:', searchTown)
    }
    
    // Add filter parameters
    if (filters.minSize > 0) params.append('minSize', filters.minSize.toString())
    if (filters.maxSize < 300) params.append('maxSize', filters.maxSize.toString())
    if (filters.propertyTypes.length > 0) params.append('propertyTypes', filters.propertyTypes.join(','))
    if (filters.minPrice > 0) params.append('minPrice', filters.minPrice.toString())
    if (filters.maxPrice < 3000000) params.append('maxPrice', filters.maxPrice.toString())
    if (filters.bedrooms.length > 0) params.append('bedrooms', filters.bedrooms.join(','))
    
    // Add sort parameters
    params.append('sortBy', sortBy)
    params.append('sortOrder', sortOrder)
    
    console.log('📡 API URL:', `${API_BASE_URL}/api/properties?${params.toString()}`)

    fetch(`${API_BASE_URL}/api/properties?${params}`)
      .then((res) => res.json())
      .then((data) => {
        setAllProperties(data.properties || [])
        setTotal(data.total)
        setLoading(false)
        console.log('✅ Properties loaded:', data.properties.length)
      })
      .catch((err) => {
        setError("Failed to load properties")
        setLoading(false)
        console.error('❌ Failed to load properties:', err)
      })
    
    // Reset to page 1 when filters change (after initial load)
    const isFilterActive = filters.minSize > 0 || filters.maxSize < 300 || 
                          filters.propertyTypes.length > 0 || filters.minPrice > 0 || 
                          filters.maxPrice < 3000000 || filters.bedrooms.length > 0
    
    if (isFilterActive && isInitialized) {
      console.log('🔄 Filters changed, resetting to page 1')
      setCurrentPage(1)
      sessionStorage.setItem('properties-current-page', '1')
    }
  }, [filters, isInitialized, searchMrt, searchTown, sortBy, sortOrder])

  const handleFilterChange = (newFilters: FilterValues) => {
    setFilters(newFilters)
  }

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
        
        {/* Sort Dropdown */}
        <div className="ml-4 flex items-center gap-2">
          <ArrowUpDown className="h-4 w-4 text-muted-foreground" />
          {isInitialized && (
            <Select
              value={`${sortBy}-${sortOrder}`}
              onValueChange={(value) => {
                const [newSortBy, newSortOrder] = value.split('-') as [typeof sortBy, typeof sortOrder]
                setSortBy(newSortBy)
                setSortOrder(newSortOrder)
              }}
            >
              <SelectTrigger className="w-[200px] h-9">
                <SelectValue placeholder="Sort by" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="id-asc">Default</SelectItem>
                <SelectItem value="alphabetical-asc">Alphabetical (A-Z)</SelectItem>
                <SelectItem value="alphabetical-desc">Alphabetical (Z-A)</SelectItem>
                <SelectItem value="price-asc">Price (Low to High)</SelectItem>
                <SelectItem value="price-desc">Price (High to Low)</SelectItem>
              </SelectContent>
            </Select>
          )}
        </div>
      </div>
    )
  }

  // Removed early returns - let the main render handle loading/error/empty states

  // Debug logging
  console.log('🔍 PropertyListings Render:', {
    allPropertiesLength: allProperties.length,
    loading,
    searchMrt,
    searchTown,
    shouldShowNoResults: allProperties.length === 0 && !loading
  })

  return (
    <div className="relative">
      {/* Center - Property listings (absolute center of page) */}
      <div className="mx-auto w-full max-w-4xl">
        {/* Search Status */}
        {(searchMrt || searchTown) && (
          <div className="mb-4">
            <div className="p-3 bg-primary/10 rounded-lg border border-primary/20 mb-3">
              <p className="text-sm font-medium text-foreground">
                {searchMrt && (
                  <>
                    <span className="text-muted-foreground">Search:</span>{" "}
                    <span className="text-primary">{searchMrt}</span>
                  </>
                )}
                {searchTown && (
                  <>
                    <span className="text-muted-foreground">Search:</span>{" "}
                    <span className="text-primary">{searchTown}</span>
                  </>
                )}
              </p>
            </div>
            {/* Search Action Buttons */}
            <div className="flex gap-3">
              <Button
                variant="outline"
                onClick={() => router.push('/')}
                className="flex-1"
              >
                Back to Search
              </Button>
              <Button
                variant="default"
                onClick={() => router.push('/properties')}
                className="flex-1"
              >
                Clear Search
              </Button>
            </div>
          </div>
        )}
        
        {/* No Results Message - Show before pagination */}
        {allProperties.length === 0 && !loading && (
          <div className="text-center py-12 bg-muted/30 rounded-lg border border-dashed mb-6">
            <div className={searchMrt || searchTown ? "mb-2" : "mb-6"}>
              <p className="text-lg font-semibold text-foreground mb-2">No properties found</p>
              <p className="text-sm text-muted-foreground">
                {(searchMrt || searchTown) 
                  ? "No properties match your search criteria. Try searching for a different location."
                  : "No properties match your filters. Try adjusting your search criteria."}
              </p>
            </div>
            {/* Only show buttons for filter-only scenarios (not when searching) */}
            {!searchMrt && !searchTown && (
              <div className="flex gap-3 justify-center max-w-md mx-auto">
                <Button
                  variant="outline"
                  onClick={() => router.push('/')}
                  className="flex-1"
                >
                  Back to Search
                </Button>
                <Button
                  variant="default"
                  onClick={() => router.push('/properties')}
                  className="flex-1"
                >
                  Clear Filters
                </Button>
              </div>
            )}
          </div>
        )}
        
        {/* Property list and pagination */}
        {allProperties.length > 0 && (
          <>
            {/* Top Pagination */}
            <PaginationControls />
            
            {/* Page Info */}
            <div className="text-center mb-4 text-sm text-muted-foreground">
              Showing {startIndex + 1} - {Math.min(endIndex, allProperties.length)} of {allProperties.length} properties
            </div>

            <div className="flex flex-col gap-6">
          {properties.map((property: any, idx: number) => {
            const propertyId = property.id // Use actual database ID
            return (
              <Card key={property._id || property.id || idx} className="flex flex-row items-center justify-between p-6 group hover:shadow-lg transition-shadow min-h-[180px]">
                <div className="flex-1 flex flex-col gap-3">
                  <Link 
                    href={`/properties/${propertyId}`}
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
                <div className="flex-shrink-0 ml-6 flex items-center gap-3">
                  <Link 
                    href={`/properties/${propertyId}`}
                  >
                    <img
                      src={"/luxury-apartment-building.png"}
                      alt="Property thumbnail"
                      className="object-cover rounded-lg"
                      style={{ width: 140, height: 105, minWidth: 140, minHeight: 105 }}
                    />
                  </Link>
                  <button
                    onClick={(e) => {
                      e.stopPropagation()
                      if (!isLoggedIn()) {
                        router.push('/login')
                      } else {
                        toggleFavourite(propertyId.toString())
                      }
                    }}
                    className={`p-2 rounded-full transition-colors ${
                      isFavourite(propertyId.toString()) 
                        ? 'bg-red-50 hover:bg-red-100' 
                        : 'bg-gray-100 hover:bg-gray-200'
                    }`}
                    aria-label="Toggle favourite"
                  >
                    <Heart className={`h-6 w-6 ${isFavourite(propertyId.toString()) ? 'fill-red-500 text-red-500' : 'text-gray-600'}`} />
                  </button>
                </div>
              </Card>
            )
          })}
            </div>

            {/* Bottom Pagination */}
            <PaginationControls />
          </>
        )}
      </div>

      {/* Right side - Sticky Filter Panel (positioned absolutely to not affect center alignment) */}
      <div className="hidden xl:block fixed right-8 top-20 w-[320px]">
        <div className="sticky top-20">
          <PropertyFilters onFilterChange={handleFilterChange} />
        </div>
      </div>
    </div>
  )
}
