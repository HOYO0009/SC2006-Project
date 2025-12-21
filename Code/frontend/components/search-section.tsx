"use client"

import type React from "react"
import { useState, useEffect, useRef } from "react"
import { useRouter } from "next/navigation"
import { Search, MapPin, Home, DollarSign } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { API_BASE_URL } from "@/lib/api-config"

export function SearchSection({ agentMode = false }: { agentMode?: boolean }) {
  const router = useRouter()
  const [searchType, setSearchType] = useState<'mrt' | 'town'>('mrt')
  const [searchQuery, setSearchQuery] = useState("")
  const [mrtSuggestions, setMrtSuggestions] = useState<string[]>([])
  const [townSuggestions, setTownSuggestions] = useState<string[]>([])
  const [showDropdown, setShowDropdown] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const [activeListingsCount, setActiveListingsCount] = useState(0)
  const [inquiriesCount, setInquiriesCount] = useState(0)

  // Fetch agent stats
  useEffect(() => {
    if (agentMode) {
      const agentId = localStorage.getItem('agentId')
      if (agentId) {
        // Fetch active listings count
        fetch(`${API_BASE_URL}/api/agent/${agentId}/listings/count`)
          .then(res => res.json())
          .then(data => setActiveListingsCount(data.count))
          .catch(err => console.error('Error fetching listings count:', err))

        // Fetch inquiries count
        fetch(`${API_BASE_URL}/api/inquiries/agent/${agentId}/count`)
          .then(res => res.json())
          .then(data => setInquiriesCount(data.count))
          .catch(err => console.error('Error fetching inquiries count:', err))
      }
    }
  }, [agentMode])

  // Fetch MRT station or town suggestions as user types
  useEffect(() => {
    if (searchType === 'mrt' && searchQuery.length > 1) {
      fetch(`/api/mrt/suggest?query=${encodeURIComponent(searchQuery)}`)
        .then(res => res.json())
        .then(data => {
          setMrtSuggestions(data.stations || [])
          setShowDropdown(true)
        })
    } else if (searchType === 'town' && searchQuery.length > 1) {
      fetch(`/api/town/suggest?query=${encodeURIComponent(searchQuery)}`)
        .then(res => res.json())
        .then(data => {
          setTownSuggestions(data.towns || [])
          setShowDropdown(true)
        })
    } else {
      setMrtSuggestions([])
      setTownSuggestions([])
      setShowDropdown(false)
    }
  }, [searchQuery, searchType])

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (searchType === 'mrt' && searchQuery) {
      router.push(`/properties?mrt=${encodeURIComponent(searchQuery)}`)
    } else if (searchType === 'town' && searchQuery) {
      router.push(`/properties?town=${encodeURIComponent(searchQuery)}`)
    } else {
      router.push("/properties")
    }
  }

  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-primary/10 via-background to-accent/5 py-16 md:py-24">
      <div className="container mx-auto px-4 md:px-6">
        <div className="mx-auto max-w-3xl text-center">
          <h1 className="mb-4 text-balance text-4xl font-bold tracking-tight text-foreground md:text-5xl lg:text-6xl">
            {agentMode ? "Welcome, Agent! Manage your property listings and connect with clients." : "Find Your Dream Home"}
          </h1>
          <p className="mb-8 text-pretty text-lg text-muted-foreground md:text-xl">
            {agentMode 
              ? "Access your dashboard to add, edit, and view your property listings."
              : "Discover the perfect property from thousands of listings across the country"}
          </p>

          <div className="mx-auto max-w-2xl">
            {/* Selection buttons */}
            <div className="flex gap-4 mb-4 justify-center">
              <Button
                variant={searchType === 'mrt' ? 'default' : 'outline'}
                onClick={() => { setSearchType('mrt'); setSearchQuery(''); setShowDropdown(false); }}
                className="flex-1"
              >
                Search by MRT Station
              </Button>
              <Button
                variant={searchType === 'town' ? 'default' : 'outline'}
                onClick={() => { setSearchType('town'); setSearchQuery(''); setShowDropdown(false); }}
                className="flex-1"
              >
                Search by Town
              </Button>
            </div>
            <form
              onSubmit={handleSearch}
              className="flex flex-col gap-3 rounded-xl bg-card p-4 shadow-lg md:flex-row md:items-center"
            >
              <div className="relative flex-1">
                <MapPin className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
                <Input
                  ref={inputRef}
                  type="text"
                  placeholder={searchType === 'mrt' ? "Enter MRT station name" : "Enter town name"}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  autoComplete="off"
                  className="h-12 border-0 bg-secondary pl-11 text-base focus-visible:ring-1"
                  onFocus={() => setShowDropdown(searchType === 'mrt' && mrtSuggestions.length > 0)}
                  onBlur={() => setTimeout(() => setShowDropdown(false), 150)}
                />
                {/* MRT autocomplete dropdown */}
                {searchType === 'mrt' && showDropdown && mrtSuggestions.length > 0 && (
                  <div className="absolute left-0 right-0 top-full z-20 mt-1 rounded-md bg-white shadow-lg border max-h-60 overflow-y-auto">
                    {mrtSuggestions.map((station) => (
                      <div
                        key={station}
                        className="px-4 py-2 cursor-pointer hover:bg-gray-100 text-left text-foreground"
                        onMouseDown={() => {
                          setSearchQuery(station)
                          setShowDropdown(false)
                          inputRef.current?.blur()
                        }}
                      >
                        {station}
                      </div>
                    ))}
                  </div>
                )}
                {/* Town autocomplete dropdown */}
                {searchType === 'town' && showDropdown && townSuggestions.length > 0 && (
                  <div className="absolute left-0 right-0 top-full z-20 mt-1 rounded-md bg-white shadow-lg border max-h-60 overflow-y-auto">
                    {townSuggestions.map((town) => (
                      <div
                        key={town}
                        className="px-4 py-2 cursor-pointer hover:bg-gray-100 text-left text-foreground"
                        onMouseDown={() => {
                          setSearchQuery(town)
                          setShowDropdown(false)
                          inputRef.current?.blur()
                        }}
                      >
                        {town}
                      </div>
                    ))}
                  </div>
                )}
              </div>
              <Button
                type="submit"
                size="lg"
                className="h-12 gap-2 bg-primary text-primary-foreground hover:bg-primary/90 md:px-8"
              >
                <Search className="h-5 w-5" />
                Search
              </Button>
            </form>

            {!agentMode && (
              <div className="mt-6 flex flex-wrap items-center justify-center gap-3 text-sm">
                <span className="text-muted-foreground">Popular:</span>
                <Button variant="outline" size="sm" className="h-8 gap-1.5 rounded-full bg-transparent">
                  <Home className="h-3.5 w-3.5" />
                  Houses
                </Button>
                <Button variant="outline" size="sm" className="h-8 gap-1.5 rounded-full bg-transparent">
                  <Building2 className="h-3.5 w-3.5" />
                  Apartments
                </Button>
                <Button variant="outline" size="sm" className="h-8 gap-1.5 rounded-full bg-transparent">
                  <DollarSign className="h-3.5 w-3.5" />
                  Under $500k
                </Button>
              </div>
            )}

            {agentMode && (
              <>
                <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6 max-w-2xl mx-auto">
                  {/* Active Listings Card */}
                  <div 
                    className="bg-card rounded-xl shadow-lg p-6 border border-border hover:shadow-xl transition-shadow cursor-pointer hover:border-primary"
                    onClick={() => router.push('/agent-dashboard/my-listings')}
                  >
                    <div className="flex flex-col items-center text-center">
                      <div className="text-5xl font-bold text-primary mb-2">{activeListingsCount}</div>
                      <div className="text-lg font-semibold text-foreground mb-1">Active Listings</div>
                      <div className="text-sm text-muted-foreground">Properties currently listed</div>
                    </div>
                  </div>

                  {/* Client Inquiries Card */}
                  <div 
                    className="bg-card rounded-xl shadow-lg p-6 border border-border hover:shadow-xl transition-shadow cursor-pointer hover:border-primary"
                    onClick={() => router.push('/agent-dashboard/inquiries')}
                  >
                    <div className="flex flex-col items-center text-center">
                      <div className="text-5xl font-bold text-primary mb-2">{inquiriesCount}</div>
                      <div className="text-lg font-semibold text-foreground mb-1">Client Inquiries</div>
                      <div className="text-sm text-muted-foreground">New messages from clients</div>
                    </div>
                  </div>
                </div>

                {/* Create New Listing Button */}
                <div className="mt-6 flex justify-center">
                  <Button
                    size="lg"
                    className="h-12 gap-2 bg-green-600 text-white hover:bg-green-700 px-8"
                    onClick={() => router.push('/agent-dashboard/create-listing')}
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <line x1="12" y1="5" x2="12" y2="19"></line>
                      <line x1="5" y1="12" x2="19" y2="12"></line>
                    </svg>
                    Create New Listing
                  </Button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}

function Building2(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18Z" />
      <path d="M6 12H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2" />
      <path d="M18 9h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-2" />
      <path d="M10 6h4" />
      <path d="M10 10h4" />
      <path d="M10 14h4" />
      <path d="M10 18h4" />
    </svg>
  )
}
