"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Slider } from "@/components/ui/slider"
import { Badge } from "@/components/ui/badge"
import { RotateCcw } from "lucide-react"

interface PropertyFiltersProps {
  onFilterChange: (filters: FilterValues) => void
}

export interface FilterValues {
  minSize: number
  maxSize: number
  propertyTypes: string[]
  minPrice: number
  maxPrice: number
  bedrooms: string[]
}

const PROPERTY_TYPES = [
  { value: "HDB", label: "HDB" },
  { value: "Condo", label: "Condo" },
  { value: "Landed", label: "Landed" },
  { value: "EC", label: "Executive Condo" },
]

const BEDROOM_OPTIONS = ["1", "2", "3", "4", "5+"]

export function PropertyFilters({ onFilterChange }: PropertyFiltersProps) {
  const router = useRouter()
  const [minSize, setMinSize] = useState(0)
  const [maxSize, setMaxSize] = useState(300)
  const [selectedTypes, setSelectedTypes] = useState<string[]>([])
  const [minPrice, setMinPrice] = useState(0)
  const [maxPrice, setMaxPrice] = useState(3000000)
  const [selectedBedrooms, setSelectedBedrooms] = useState<string[]>([])

  const togglePropertyType = (type: string) => {
    setSelectedTypes(prev =>
      prev.includes(type)
        ? prev.filter(t => t !== type)
        : [...prev, type]
    )
  }

  const toggleBedroom = (bedroom: string) => {
    setSelectedBedrooms(prev =>
      prev.includes(bedroom)
        ? prev.filter(b => b !== bedroom)
        : [...prev, bedroom]
    )
  }

  const handleApply = () => {
    const filters: FilterValues = {
      minSize,
      maxSize,
      propertyTypes: selectedTypes,
      minPrice,
      maxPrice,
      bedrooms: selectedBedrooms,
    }
    console.log('🔍 Applying filters:', filters)
    onFilterChange(filters)
  }

  const handleReset = () => {
    setMinSize(0)
    setMaxSize(300)
    setSelectedTypes([])
    setMinPrice(0)
    setMaxPrice(3000000)
    setSelectedBedrooms([])
    
    const resetFilters: FilterValues = {
      minSize: 0,
      maxSize: 300,
      propertyTypes: [],
      minPrice: 0,
      maxPrice: 3000000,
      bedrooms: [],
    }
    console.log('🔄 Resetting filters')
    onFilterChange(resetFilters)
    
    // Note: We don't clear search params here, only filters
    // Search params (mrt/town) should remain intact
  }

  return (
    <Card className="p-6 border-2">
      <h2 className="text-lg font-bold text-foreground mb-6">Filters</h2>
      
      <div className="space-y-6">
        {/* Property Size Filter */}
        <div>
          <label className="text-sm font-semibold text-foreground mb-3 block">
            Property Size (sqm)
          </label>
          <div className="space-y-3">
            <Slider
              min={0}
              max={300}
              step={5}
              value={[minSize, maxSize]}
              onValueChange={(values) => {
                setMinSize(values[0])
                setMaxSize(values[1])
              }}
              className="w-full"
            />
            <div className="flex justify-between text-sm text-muted-foreground">
              <span>{minSize} sqm</span>
              <span>{maxSize === 300 ? '300+ sqm' : `${maxSize} sqm`}</span>
            </div>
          </div>
        </div>

        {/* Property Type Filter */}
        <div>
          <label className="text-sm font-semibold text-foreground mb-3 block">
            Property Type
          </label>
          <div className="flex flex-col gap-2">
            {PROPERTY_TYPES.map((type) => (
              <Button
                key={type.value}
                variant={selectedTypes.includes(type.value) ? "default" : "outline"}
                size="sm"
                onClick={() => togglePropertyType(type.value)}
                className="w-full justify-start"
              >
                {type.label}
              </Button>
            ))}
          </div>
        </div>

        {/* Price Filter */}
        <div>
          <label className="text-sm font-semibold text-foreground mb-3 block">
            Price Range (S$)
          </label>
          <div className="space-y-3">
            <Slider
              min={0}
              max={3000000}
              step={50000}
              value={[minPrice, maxPrice]}
              onValueChange={(values) => {
                setMinPrice(values[0])
                setMaxPrice(values[1])
              }}
              className="w-full"
            />
            <div className="flex justify-between text-sm text-muted-foreground">
              <span>S${(minPrice / 1000).toFixed(0)}k</span>
              <span>{maxPrice === 3000000 ? 'S$3M+' : `S$${(maxPrice / 1000).toFixed(0)}k`}</span>
            </div>
          </div>
        </div>

        {/* Bedrooms Filter */}
        <div>
          <label className="text-sm font-semibold text-foreground mb-3 block">
            Bedrooms
          </label>
          <div className="grid grid-cols-2 gap-2">
            {BEDROOM_OPTIONS.map((bedroom) => (
              <Button
                key={bedroom}
                variant={selectedBedrooms.includes(bedroom) ? "default" : "outline"}
                size="sm"
                onClick={() => toggleBedroom(bedroom)}
                className="w-full"
              >
                {bedroom} {bedroom === '5+' ? '' : bedroom === '1' ? 'Bed' : 'Beds'}
              </Button>
            ))}
          </div>
        </div>

        {/* Active Filters Count */}
        {(selectedTypes.length > 0 || selectedBedrooms.length > 0) && (
          <div className="text-center">
            <Badge variant="secondary">
              {selectedTypes.length + selectedBedrooms.length} filters active
            </Badge>
          </div>
        )}

        {/* Action Buttons at Bottom */}
        <div className="pt-4 border-t space-y-3">
          <Button
            onClick={handleApply}
            size="lg"
            className="w-full bg-primary hover:bg-primary/90"
          >
            Apply Filters
          </Button>
          <Button
            onClick={handleReset}
            size="lg"
            variant="outline"
            className="w-full gap-2"
          >
            <RotateCcw className="h-4 w-4" />
            Reset
          </Button>
        </div>
      </div>
    </Card>
  )
}
