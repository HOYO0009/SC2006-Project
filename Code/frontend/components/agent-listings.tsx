"use client"
import React, { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { API_BASE_URL } from "@/lib/api-config"

interface Property {
  id: number
  property_type: string
  town: string
  flat_type: string
  block: string
  street_name: string
  storey_range: string
  floor_area_sqm: number
  flat_model: string
  resale_price: number
  created_at: string
}

export const AgentListings: React.FC = () => {
  const router = useRouter()
  const [properties, setProperties] = useState<Property[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [deletingId, setDeletingId] = useState<number | null>(null)

  useEffect(() => {
    const fetchListings = async () => {
      setLoading(true)
      try {
        const agentId = localStorage.getItem('agentId')
        
        if (!agentId) {
          router.push('/agent-login')
          return
        }

        const response = await fetch(`${API_BASE_URL}/api/properties/agent/${agentId}`)
        
        if (!response.ok) {
          throw new Error('Failed to fetch listings')
        }

        const data = await response.json()
        setProperties(data)
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load listings')
      } finally {
        setLoading(false)
      }
    }

    fetchListings()
  }, [router])

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-SG', {
      style: 'currency',
      currency: 'SGD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(price)
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-SG', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    })
  }

  const handleDelete = async (propertyId: number) => {
    if (!confirm('Are you sure you want to delete this listing? This action cannot be undone.')) {
      return
    }

    setDeletingId(propertyId)
    
    try {
      const agentId = localStorage.getItem('agentId')
      
      if (!agentId) {
        throw new Error('Agent not logged in')
      }

      const response = await fetch(
        `${API_BASE_URL}/api/properties/${propertyId}?agentId=${agentId}`,
        {
          method: 'DELETE',
        }
      )

      if (!response.ok) {
        const data = await response.json()
        throw new Error(data.error || 'Failed to delete listing')
      }

      // Remove the deleted property from the list
      setProperties(prev => prev.filter(p => p.id !== propertyId))
      
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to delete listing')
    } finally {
      setDeletingId(null)
    }
  }

  if (loading) {
    return (
      <div className="text-center py-12">
        <div className="text-lg">Loading your listings...</div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded">
        {error}
      </div>
    )
  }

  if (properties.length === 0) {
    return (
      <Card className="p-12 text-center">
        <div className="space-y-4">
          <div className="text-6xl">🏠</div>
          <h2 className="text-2xl font-semibold">No listings yet</h2>
          <p className="text-muted-foreground">
            Start by creating your first property listing
          </p>
          <Button onClick={() => router.push('/agent-dashboard/create-listing')}>
            Create Your First Listing
          </Button>
        </div>
      </Card>
    )
  }

  return (
    <div className="grid gap-6">
      {properties.map((property) => (
        <Card key={property.id} className="p-6 hover:shadow-lg transition-shadow">
          <div className="flex justify-between items-start">
            <div className="flex-1">
              <div className="flex items-start gap-4 mb-4">
                <div className="flex-1">
                  <h3 className="text-xl font-semibold mb-2">
                    {property.block} {property.street_name}
                  </h3>
                  <div className="flex flex-wrap gap-2 mb-3">
                    {property.property_type && (
                      <Badge className="bg-primary">{property.property_type}</Badge>
                    )}
                    <Badge variant="secondary">{property.town}</Badge>
                    <Badge variant="outline">{property.flat_type}</Badge>
                    {property.flat_model && property.flat_model !== "NIL" && (
                      <Badge variant="outline">{property.flat_model}</Badge>
                    )}
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-2xl font-bold text-primary">
                    {formatPrice(property.resale_price)}
                  </div>
                  <div className="text-sm text-muted-foreground">
                    Listed on {formatDate(property.created_at)}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                {property.floor_area_sqm && (
                  <div>
                    <div className="text-muted-foreground">Floor Area</div>
                    <div className="font-medium">{property.floor_area_sqm} sqm</div>
                  </div>
                )}
                {property.storey_range && (
                  <div>
                    <div className="text-muted-foreground">Storey</div>
                    <div className="font-medium">{property.storey_range}</div>
                  </div>
                )}
                <div>
                  <div className="text-muted-foreground">Property ID</div>
                  <div className="font-medium">#{property.id}</div>
                </div>
              </div>
            </div>
          </div>

          <div className="flex gap-2 mt-4 pt-4 border-t">
            <Button
              variant="outline"
              size="sm"
              onClick={() => router.push(`/properties/${property.id}`)}
            >
              View Details
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => router.push(`/agent-dashboard/edit-listing/${property.id}`)}
            >
              Edit
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleDelete(property.id)}
              disabled={deletingId === property.id}
              className="text-red-600 hover:text-red-700"
            >
              {deletingId === property.id ? 'Deleting...' : 'Delete'}
            </Button>
          </div>
        </Card>
      ))}
    </div>
  )
}
