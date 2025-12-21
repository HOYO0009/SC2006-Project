"use client"

import { useState, useEffect } from "react"
import { MapContainerComponent } from "@/components/map-container"
import { PropertySidebar } from "@/components/property-sidebar"
import { API_BASE_URL } from "@/lib/api-config"

export type Property = {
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
  bedrooms?: number
  bathrooms?: number
}

export function MapView() {
  const [selectedProperty, setSelectedProperty] = useState<Property | null>(null)
  const [allProperties, setAllProperties] = useState<Property[]>([])
  const [loading, setLoading] = useState(true)

  // Fetch all properties once on mount
  useEffect(() => {
    const fetchAllProperties = async () => {
      setLoading(true)
      try {
        console.log('🗺️ Fetching all properties for clustering...')
        const response = await fetch(`${API_BASE_URL}/api/properties/map`)
        if (response.ok) {
          const data = await response.json()
          console.log(`✅ Loaded ${data.length} properties for map`)
          setAllProperties(data)
        } else {
          console.error('Failed to fetch properties:', response.status, response.statusText)
        }
      } catch (error) {
        console.error('Error fetching properties:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchAllProperties()
  }, [])

  return (
    <div className="flex flex-1 h-full overflow-hidden">
      <MapContainerComponent
        properties={allProperties}
        selectedProperty={selectedProperty}
        onPropertySelect={setSelectedProperty}
        loading={loading}
      />
      <PropertySidebar
        properties={allProperties}
        selectedProperty={selectedProperty}
        onPropertySelect={setSelectedProperty}
        loading={loading}
      />
    </div>
  )
}
