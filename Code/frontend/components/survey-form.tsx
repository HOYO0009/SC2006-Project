"use client"

import type React from "react"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Checkbox } from "@/components/ui/checkbox"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Slider } from "@/components/ui/slider"
import { DollarSign, MapPin, Home, Bed, Star } from "lucide-react"
import { API_BASE_URL } from "@/lib/api-config"

const amenities = [
  { id: "mrt", label: "MRT" },
  { id: "shopping", label: "Shopping Mall" },
  { id: "hawker", label: "Hawker Centre" },
  { id: "healthcare", label: "Healthcare" },
  { id: "park", label: "Park" },
  { id: "gym", label: "Gym" },
  { id: "school", label: "School" },
]

const propertyTypes = [
  { id: "hdb", label: "HDB" },
  { id: "ec", label: "EC" },
  { id: "condo", label: "Condo" },
  { id: "landed", label: "Landed" },
]

const bedroomOptions = [
  { id: "1", label: "1 bedroom" },
  { id: "2", label: "2 bedrooms" },
  { id: "3", label: "3 bedrooms" },
  { id: "4", label: "4 bedrooms" },
  { id: "5+", label: "5+ bedrooms" },
]

export function SurveyForm() {
  const router = useRouter()
  const [budget, setBudget] = useState([100000, 5000000])
  const [region, setRegion] = useState("")
  const [selectedPropertyTypes, setSelectedPropertyTypes] = useState<string[]>([])
  const [selectedBedrooms, setSelectedBedrooms] = useState<string[]>([])
  const [amenityRatings, setAmenityRatings] = useState<Record<string, number>>(
    Object.fromEntries(amenities.map((a) => [a.id, 5])),
  )
  const [isSubmitting, setIsSubmitting] = useState(false)

  const formatBudget = (value: number) => {
    if (value >= 5000000) return "S$5,000,000+"
    return `S$${value.toLocaleString()}`
  }

  const handlePropertyTypeChange = (typeId: string, checked: boolean) => {
    setSelectedPropertyTypes((prev) => (checked ? [...prev, typeId] : prev.filter((id) => id !== typeId)))
  }

  const handleBedroomChange = (bedroomId: string, checked: boolean) => {
    setSelectedBedrooms((prev) => (checked ? [...prev, bedroomId] : prev.filter((id) => id !== bedroomId)))
  }

  const handleAmenityRatingChange = (amenityId: string, rating: number) => {
    setAmenityRatings((prev) => ({ ...prev, [amenityId]: rating }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!region) {
      alert("Please select a preferred region")
      return
    }
    
    if (selectedPropertyTypes.length === 0) {
      alert("Please select at least one property type")
      return
    }
    
    if (selectedBedrooms.length === 0) {
      alert("Please select at least one bedroom option")
      return
    }
    
    setIsSubmitting(true)
    
    try {
      const payload = {
        budget: {
          min: budget[0],
          max: budget[1],
        },
        region,
        propertyTypes: selectedPropertyTypes,
        bedrooms: selectedBedrooms,
        amenityRatings,
      }
      
      console.log('📤 Submitting survey data:', payload)
      
      const response = await fetch(`${API_BASE_URL}/api/scoring/calculate`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      })
      
      console.log('📥 Response status:', response.status)
      
      const data = await response.json()
      console.log('📥 Response data:', data)
      
      if (!response.ok) {
        throw new Error(data.error || "Failed to calculate property scores")
      }
      
      // Store results in localStorage (more persistent than sessionStorage)
      localStorage.setItem("scoredProperties", JSON.stringify(data.properties))
      localStorage.setItem("scoredPropertiesPage", "1") // Reset to first page
      
      console.log('✅ Stored results, navigating to results page')
      
      // Navigate to results page
      router.push("/survey/results")
    } catch (error) {
      console.error("❌ Error submitting survey:", error)
      alert(`Failed to calculate property scores: ${error instanceof Error ? error.message : 'Unknown error'}. Please check the console for details.`)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Budget Section */}
      <Card className="p-6">
        <div className="mb-6 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
            <DollarSign className="h-5 w-5 text-primary" />
          </div>
          <div>
            <h2 className="text-xl font-semibold text-foreground">Budget Range</h2>
            <p className="text-sm text-muted-foreground">Set your minimum and maximum budget</p>
          </div>
        </div>
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-foreground">{formatBudget(budget[0])}</span>
            <span className="text-sm font-medium text-foreground">{formatBudget(budget[1])}</span>
          </div>
          <Slider min={100000} max={5000000} step={50000} value={budget} onValueChange={setBudget} className="w-full" />
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>S$100,000</span>
            <span>S$5,000,000+</span>
          </div>
        </div>
      </Card>

      {/* Region Section */}
      <Card className="p-6">
        <div className="mb-6 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
            <MapPin className="h-5 w-5 text-primary" />
          </div>
          <div>
            <h2 className="text-xl font-semibold text-foreground">Preferred Region</h2>
            <p className="text-sm text-muted-foreground">Select your preferred location in Singapore</p>
          </div>
        </div>
        <Select value={region} onValueChange={setRegion}>
          <SelectTrigger className="w-full">
            <SelectValue placeholder="Select a region" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="north">North</SelectItem>
            <SelectItem value="north-east">North-East</SelectItem>
            <SelectItem value="east">East</SelectItem>
            <SelectItem value="central">Central</SelectItem>
            <SelectItem value="west">West</SelectItem>
          </SelectContent>
        </Select>
      </Card>

      {/* Property Type Section */}
      <Card className="p-6">
        <div className="mb-6 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
            <Home className="h-5 w-5 text-primary" />
          </div>
          <div>
            <h2 className="text-xl font-semibold text-foreground">Property Type</h2>
            <p className="text-sm text-muted-foreground">Select all property types you're interested in</p>
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          {propertyTypes.map((type) => (
            <label
              key={type.id}
              htmlFor={type.id}
              className="flex items-center gap-3 rounded-lg border border-border p-4 transition-colors hover:bg-muted/50 cursor-pointer"
            >
              <Checkbox
                id={type.id}
                checked={selectedPropertyTypes.includes(type.id)}
                onCheckedChange={(checked) => handlePropertyTypeChange(type.id, checked as boolean)}
              />
              <span className="flex-1 text-sm font-medium">
                {type.label}
              </span>
            </label>
          ))}
        </div>
      </Card>

      {/* Bedrooms Section */}
      <Card className="p-6">
        <div className="mb-6 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
            <Bed className="h-5 w-5 text-primary" />
          </div>
          <div>
            <h2 className="text-xl font-semibold text-foreground">Number of Bedrooms</h2>
            <p className="text-sm text-muted-foreground">Select all bedroom configurations you prefer</p>
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {bedroomOptions.map((option) => (
            <label
              key={option.id}
              htmlFor={`bedroom-${option.id}`}
              className="flex items-center gap-3 rounded-lg border border-border p-4 transition-colors hover:bg-muted/50 cursor-pointer"
            >
              <Checkbox
                id={`bedroom-${option.id}`}
                checked={selectedBedrooms.includes(option.id)}
                onCheckedChange={(checked) => handleBedroomChange(option.id, checked as boolean)}
              />
              <span className="flex-1 text-sm font-medium">
                {option.label}
              </span>
            </label>
          ))}
        </div>
      </Card>

      {/* Amenities Section */}
      <Card className="p-6">
        <div className="mb-6 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
            <Star className="h-5 w-5 text-primary" />
          </div>
          <div>
            <h2 className="text-xl font-semibold text-foreground">Amenity Importance</h2>
            <p className="text-sm text-muted-foreground">
              Rate the importance of each amenity (0 = Not important, 10 = Very important)
            </p>
          </div>
        </div>
        <div className="space-y-6">
          {amenities.map((amenity) => (
            <div key={amenity.id} className="space-y-3">
              <div className="flex items-center justify-between">
                <Label className="text-sm font-medium">{amenity.label}</Label>
                <span className="flex h-8 w-12 items-center justify-center rounded-md bg-primary/10 text-sm font-semibold text-primary">
                  {amenityRatings[amenity.id]}
                </span>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-xs text-muted-foreground">0</span>
                <Slider
                  min={0}
                  max={10}
                  step={1}
                  value={[amenityRatings[amenity.id]]}
                  onValueChange={(value) => handleAmenityRatingChange(amenity.id, value[0])}
                  className="flex-1"
                />
                <span className="text-xs text-muted-foreground">10</span>
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Submit Button */}
      <div className="flex justify-center pt-4">
        <Button
          type="submit"
          size="lg"
          className="w-full bg-primary text-primary-foreground hover:bg-primary/90 sm:w-auto sm:px-12"
          disabled={isSubmitting}
        >
          {isSubmitting ? "Calculating..." : "Find My Perfect Home"}
        </Button>
      </div>
    </form>
  )
}
