"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { API_BASE_URL } from "@/lib/api-config"

const TOWNS = [
  "ANG MO KIO", "BEDOK", "BISHAN", "BUKIT BATOK", "BUKIT MERAH", "BUKIT PANJANG", 
  "BUKIT TIMAH", "CENTRAL AREA", "CHOA CHU KANG", "CLEMENTI", "GEYLANG", "HOUGANG",
  "JURONG EAST", "JURONG WEST", "KALLANG/WHAMPOA", "MARINE PARADE", "PASIR RIS",
  "PUNGGOL", "QUEENSTOWN", "SEMBAWANG", "SENGKANG", "SERANGOON", "TAMPINES",
  "TOA PAYOH", "WOODLANDS", "YISHUN"
]

const FLAT_TYPES = [
  "1 ROOM", "2 ROOM", "3 ROOM", "4 ROOM", "5 ROOM", "EXECUTIVE", "MULTI-GENERATION"
]

const BEDROOM_OPTIONS = [
  "1", "2", "3", "4", "5", "5+"
]

const FLAT_MODELS = [
  "Improved", "Model A", "Standard", "Simplified", "New Generation", "Premium Apartment",
  "Apartment", "Maisonette", "DBSS", "Type S1", "Type S2", "Premium Maisonette",
  "Multi Generation", "Terrace", "Improved-Maisonette", "Premium Apartment Loft"
]

const PROPERTY_TYPES = [
  "HDB",
  "Condo", 
  "Landed",
  "EC"
]

export function CreateListingForm() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState(false)
  const [formData, setFormData] = useState({
    property_type: "",
    town: "",
    flat_type: "",
    block: "",
    street_name: "",
    storey_range: "",
    floor_area_sqm: "",
    flat_model: "",
    lease_commence_date: "",
    remaining_lease: "",
    resale_price: ""
  })

  const handleChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  const handlePropertyTypeChange = (value: string) => {
    // If Condo or Landed is selected, auto-fill flat_model to NIL
    if (value === "Condo" || value === "Landed") {
      setFormData(prev => ({ 
        ...prev, 
        property_type: value,
        flat_model: "NIL"
      }))
    } else {
      setFormData(prev => ({ 
        ...prev, 
        property_type: value,
        flat_model: ""
      }))
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError("")

    try {
      // Validate lease commence year is 4 digits
      if (formData.lease_commence_date && formData.lease_commence_date.length !== 4) {
        throw new Error('Lease Commence Year must be exactly 4 digits')
      }

      // Validate lease commence year is within valid range
      if (formData.lease_commence_date) {
        const year = parseInt(formData.lease_commence_date)
        const currentYear = new Date().getFullYear()
        if (year < 1960 || year > currentYear) {
          throw new Error(`Lease Commence Year must be between 1960 and ${currentYear}`)
        }
      }

      // Validate floor area is positive
      if (formData.floor_area_sqm && parseInt(formData.floor_area_sqm) <= 0) {
        throw new Error('Floor Area must be a positive number')
      }

      // Validate resale price is positive
      if (parseFloat(formData.resale_price) <= 0) {
        throw new Error('Resale Price must be a positive number')
      }

      // Validate required fields
      if (!formData.property_type || !formData.town || !formData.flat_type || 
          !formData.block || !formData.street_name || !formData.resale_price) {
        throw new Error('Please fill in all required fields marked with *')
      }
      // Get agent_id from localStorage (should be set when agent logs in)
      const agentId = localStorage.getItem('agentId')
      console.log('🔍 Agent ID from localStorage:', agentId)
      
      if (!agentId) {
        throw new Error('Agent not logged in. Please log out and log in again.')
      }

      // Geocode the address first
      const address = `${formData.block} ${formData.street_name}, ${formData.town}, Singapore`
      console.log('🗺️ Geocoding address:', address)
      
      const geocodeResponse = await fetch(
        `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(address)}&format=json&limit=1&countrycodes=sg`,
        {
          headers: {
            'User-Agent': 'HomeCast/1.0'
          }
        }
      )
      
      const geocodeData = await geocodeResponse.json()
      
      if (!geocodeData || geocodeData.length === 0) {
        throw new Error('Invalid address - could not geocode location. Please check the block, street name, and town.')
      }

      const latitude = parseFloat(geocodeData[0].lat)
      const longitude = parseFloat(geocodeData[0].lon)
      
      console.log('✅ Geocoded coordinates:', { latitude, longitude })

      // Create the property listing with geocoded coordinates
      const response = await fetch(`${API_BASE_URL}/api/properties`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          agent_id: parseInt(agentId),
          ...formData,
          floor_area_sqm: formData.floor_area_sqm ? parseInt(formData.floor_area_sqm) : null,
          lease_commence_date: formData.lease_commence_date ? parseInt(formData.lease_commence_date) : null,
          resale_price: parseFloat(formData.resale_price),
          latitude,
          longitude,
        }),
      })

      if (!response.ok) {
        const data = await response.json()
        throw new Error(data.error || 'Failed to create listing')
      }

      const data = await response.json()
      
      // Show success message
      setSuccess(true)
      
      // Redirect after 2 seconds
      setTimeout(() => {
        router.push('/agent-dashboard/my-listings')
      }, 2000)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create listing')
    } finally {
      setLoading(false)
    }
  }

  // Show success card
  if (success) {
    return (
      <Card className="p-8">
        <div className="text-center space-y-4">
          <div className="mx-auto w-16 h-16 bg-green-100 dark:bg-green-900/20 rounded-full flex items-center justify-center">
            <svg
              className="w-8 h-8 text-green-600 dark:text-green-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M5 13l4 4L19 7"
              />
            </svg>
          </div>
          <h2 className="text-2xl font-semibold">Listing Created Successfully!</h2>
          <p className="text-muted-foreground">
            Your property listing has been created. Redirecting to your listings...
          </p>
        </div>
      </Card>
    )
  }

  return (
    <Card className="p-8">
      <form onSubmit={handleSubmit} className="space-y-6">
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Property Type */}
          <div className="space-y-2">
            <Label htmlFor="property_type">Property Type *</Label>
            <Select value={formData.property_type} onValueChange={handlePropertyTypeChange}>
              <SelectTrigger>
                <SelectValue placeholder="Select property type" />
              </SelectTrigger>
              <SelectContent>
                {PROPERTY_TYPES.map(type => (
                  <SelectItem key={type} value={type}>{type}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Town */}
          <div className="space-y-2">
            <Label htmlFor="town">Town *</Label>
            <Select value={formData.town} onValueChange={(value) => handleChange('town', value)}>
              <SelectTrigger>
                <SelectValue placeholder="Select town" />
              </SelectTrigger>
              <SelectContent>
                {TOWNS.map(town => (
                  <SelectItem key={town} value={town}>{town}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Flat Type / Number of Bedrooms */}
          <div className="space-y-2">
            <Label htmlFor="flat_type">
              {formData.property_type === "Condo" || formData.property_type === "Landed" 
                ? "Number of Bedrooms *" 
                : "Flat Type *"}
            </Label>
            <Select 
              value={formData.flat_type} 
              onValueChange={(value) => handleChange('flat_type', value)}
            >
              <SelectTrigger>
                <SelectValue placeholder={
                  formData.property_type === "Condo" || formData.property_type === "Landed"
                    ? "Select number of bedrooms"
                    : "Select flat type"
                } />
              </SelectTrigger>
              <SelectContent>
                {(formData.property_type === "Condo" || formData.property_type === "Landed" 
                  ? BEDROOM_OPTIONS 
                  : FLAT_TYPES
                ).map(type => (
                  <SelectItem key={type} value={type}>{type}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Block */}
          <div className="space-y-2">
            <Label htmlFor="block">Block *</Label>
            <Input
              id="block"
              value={formData.block}
              onChange={(e) => {
                const value = e.target.value
                // Allow only alphanumeric characters and spaces - no minus sign
                if (value === '' || /^[0-9A-Za-z\s]+$/.test(value)) {
                  handleChange('block', value)
                }
              }}
              placeholder="e.g., 123 or 123A"
              required
              maxLength={10}
            />
          </div>

          {/* Street Name */}
          <div className="space-y-2">
            <Label htmlFor="street_name">Street Name *</Label>
            <Input
              id="street_name"
              value={formData.street_name}
              onChange={(e) => {
                const value = e.target.value
                // Allow letters, numbers, spaces, and common punctuation
                if (value === '' || /^[A-Za-z0-9\s\-\/'()]+$/.test(value)) {
                  handleChange('street_name', value.toUpperCase())
                }
              }}
              placeholder="e.g., ANG MO KIO AVE 10"
              required
              maxLength={50}
            />
          </div>

          {/* Storey Range */}
          <div className="space-y-2">
            <Label htmlFor="storey_range">Storey Range</Label>
            <Input
              id="storey_range"
              value={formData.storey_range}
              onChange={(e) => {
                const value = e.target.value
                // Allow format like "10 TO 12" or "01 TO 03"
                if (value === '' || /^[0-9\s\-TOto]+$/.test(value)) {
                  handleChange('storey_range', value.toUpperCase())
                }
              }}
              placeholder="e.g., 10 TO 12"
              maxLength={15}
            />
            <p className="text-xs text-muted-foreground">Format: "10 TO 12" or "01-03"</p>
          </div>

          {/* Floor Area */}
          <div className="space-y-2">
            <Label htmlFor="floor_area_sqm">Floor Area (sqm)</Label>
            <Input
              id="floor_area_sqm"
              type="number"
              min="1"
              max="10000"
              value={formData.floor_area_sqm}
              onChange={(e) => handleChange('floor_area_sqm', e.target.value)}
              placeholder="e.g., 73"
            />
          </div>

          {/* Flat Model */}
          <div className="space-y-2">
            <Label htmlFor="flat_model">Flat Model</Label>
            <Select 
              value={formData.flat_model} 
              onValueChange={(value) => handleChange('flat_model', value)}
              disabled={formData.property_type === "Condo" || formData.property_type === "Landed"}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select flat model" />
              </SelectTrigger>
              <SelectContent>
                {FLAT_MODELS.map(model => (
                  <SelectItem key={model} value={model}>{model}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            {(formData.property_type === "Condo" || formData.property_type === "Landed") && (
              <p className="text-xs text-muted-foreground">Auto-filled as NIL for {formData.property_type}</p>
            )}
          </div>

          {/* Lease Commence Date */}
          <div className="space-y-2">
            <Label htmlFor="lease_commence_date">Lease Commence Year</Label>
            <Input
              id="lease_commence_date"
              type="number"
              min="1960"
              max={new Date().getFullYear()}
              value={formData.lease_commence_date}
              onChange={(e) => {
                const value = e.target.value
                // Only allow 4 digits
                if (value === '' || (value.length <= 4 && /^\d+$/.test(value))) {
                  handleChange('lease_commence_date', value)
                }
              }}
              placeholder="e.g., 1984"
              maxLength={4}
            />
            <p className="text-xs text-muted-foreground">Must be a 4-digit year (1960-{new Date().getFullYear()})</p>
          </div>

          {/* Remaining Lease */}
          <div className="space-y-2">
            <Label htmlFor="remaining_lease">Remaining Lease</Label>
            <Input
              id="remaining_lease"
              value={formData.remaining_lease}
              onChange={(e) => {
                const value = e.target.value
                // Allow format like "61 years 04 months" or "99 years" - no minus sign allowed
                if (value === '' || /^[0-9\sa-zA-Z]+$/.test(value)) {
                  handleChange('remaining_lease', value)
                }
              }}
              placeholder="e.g., 61 years 04 months"
              maxLength={30}
            />
            <p className="text-xs text-muted-foreground">Format: "61 years 04 months" or "99 years"</p>
          </div>

          {/* Resale Price */}
          <div className="space-y-2">
            <Label htmlFor="resale_price">Resale Price (SGD) *</Label>
            <Input
              id="resale_price"
              type="number"
              step="0.01"
              min="1"
              max="100000000"
              value={formData.resale_price}
              onChange={(e) => {
                const value = e.target.value
                // Prevent negative values by checking if value starts with minus
                if (value === '' || (!value.startsWith('-') && parseFloat(value) >= 0)) {
                  handleChange('resale_price', value)
                }
              }}
              onKeyDown={(e) => {
                // Block minus key, e key (scientific notation)
                if (e.key === '-' || e.key === 'e' || e.key === 'E') {
                  e.preventDefault()
                }
              }}
              placeholder="e.g., 450000"
              required
            />
            <p className="text-xs text-muted-foreground">Must be a positive number (max: $100,000,000)</p>
          </div>
        </div>

        <div className="text-sm text-muted-foreground bg-blue-50 dark:bg-blue-900/20 p-3 rounded border border-blue-200 dark:border-blue-800">
          💡 <strong>Note:</strong> The property location will be automatically geocoded from the address you provide (Block, Street Name, and Town).
        </div>

        <div className="flex gap-4 pt-4">
          <Button
            type="submit"
            disabled={loading}
            className="flex-1"
          >
            {loading ? 'Creating...' : 'Create Listing'}
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => router.back()}
            disabled={loading}
          >
            Cancel
          </Button>
        </div>
      </form>
    </Card>
  )
}
