"use client"

import { useEffect, useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { Bed, Bath, Maximize, Heart } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { useFavourites } from "@/hooks/use-favourites"
import { ContactAgentDialog } from "@/components/contact-agent-dialog"
import { getField, getBedrooms, getBathrooms } from "@/lib/property-utils"
import { API_BASE_URL } from "@/lib/api-config"
import dynamic from 'next/dynamic';

const MiniMap = dynamic(() => import('./mini-map'), { ssr: false });

interface School {
  school_name: string;
  address: string;
  postal_code: string;
  latitude: number;
  longitude: number;
  distance: number;
}

function NearestSchools({ address }: { address: string }) {
  const [schools, setSchools] = useState<School[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchData() {
      setLoading(true);
      try {
        const response = await fetch(`/api/schools/nearest?address=${encodeURIComponent(address)}`);
        const text = await response.text();
        if (!text || text.trim() === '') {
          throw new Error('Empty response from server');
        }
        let data;
        try {
          data = JSON.parse(text);
        } catch (parseError) {
          throw new Error('Invalid JSON response from server');
        }
        if (!response.ok) {
          throw new Error(data.error || 'Failed to fetch nearest schools');
        }
        setSchools(data.nearestSchools || []);
        setError("");
      } catch (e) {
        setError(e instanceof Error ? e.message : "Failed to load nearest schools");
        setSchools([]);
      } finally {
        setLoading(false);
      }
    }
    if (address) fetchData();
  }, [address]);

  if (loading) return <div>Loading nearest schools...</div>;
  return (
    <section className="mt-8 w-full">
  <h2 className="text-2xl font-bold mb-4">🏫 Nearest Schools</h2>
      {error && <div className="text-red-600 mb-2 p-3 bg-red-50 rounded">{error}</div>}
      {!error && schools.length === 0 && <div className="text-muted-foreground">No schools found nearby.</div>}
      <ul className="space-y-4">
        {schools.map((school, index) => (
          <li key={index} className="flex justify-between items-start border rounded-lg p-4 hover:bg-accent/50 transition-colors">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-xl font-bold text-primary">#{index + 1}</span>
                <span className="font-semibold text-lg">{school.school_name}</span>
              </div>
              <span className="text-sm text-muted-foreground block">{school.address} {school.postal_code}</span>
            </div>
            <div className="flex flex-col items-end ml-4">
              <span className="text-2xl font-bold text-primary">{(school.distance/1000).toFixed(2)}</span>
              <span className="text-xs text-muted-foreground">km away</span>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

interface Clinic {
  clinic_name: string;
  latitude: number;
  longitude: number;
  distance: number;
}

function NearestClinic({ address }: { address: string }) {
  const [clinic, setClinic] = useState<Clinic | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  useEffect(() => {
    async function fetchData() {
      setLoading(true)
      try {
        const response = await fetch(`/api/clinics/nearest?address=${encodeURIComponent(address)}`);
        const text = await response.text();
        if (!text || text.trim() === '') {
          throw new Error('Empty response from server');
        }
        let data;
        try {
          data = JSON.parse(text);
        } catch (parseError) {
          throw new Error('Invalid JSON response from server');
        }
        if (!response.ok) {
          throw new Error(data.error || 'Failed to fetch nearest clinic');
        }
        if (data && data.length > 0) {
          setClinic(data[0]);
        } else {
          setClinic(null);
        }
        setError("");
      } catch (e) {
        setError(e instanceof Error ? e.message : "Failed to load nearest clinic");
        setClinic(null);
      } finally {
        setLoading(false);
      }
    }
    if (address) fetchData()
  }, [address])

  if (loading) return <div>Loading nearest clinic...</div>
  return (
    <section className="mt-8 w-full">
      <h2 className="text-2xl font-bold mb-4">🏥 Nearest Clinic</h2>
      {error && <div className="text-red-600 mb-2 p-3 bg-red-50 rounded">{error}</div>}
      {!error && !clinic && <div className="text-muted-foreground">No clinics found nearby.</div>}
      {clinic && (
        <div className="flex justify-between items-center border rounded-lg p-4 hover:bg-accent/50 transition-colors">
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <span className="font-semibold text-lg">{clinic.clinic_name}</span>
            </div>
          </div>
          <div className="flex flex-col items-end ml-4">
            <span className="text-2xl font-bold text-primary">{(clinic.distance/1000).toFixed(2)}</span>
            <span className="text-xs text-muted-foreground">km away</span>
          </div>
        </div>
      )}
    </section>
  )
}

interface Hawker {
  id: number;
  name: string;
  address: string;
  distance: number;
}

interface MRTExit {
  id: number;
  exitCode: string;
  stationName: string;
  exitLetter: string;
  distance: number;
}

interface Park {
  id: number;
  park_name: string;
  distance: number;
}

interface Gym {
  gym_name: string;
  latitude: number;
  longitude: number;
  distance: number;
}

function NearestHawkerCentres({ address }: { address: string }) {
  const [centres, setCentres] = useState<Hawker[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  useEffect(() => {
    async function fetchData() {
      setLoading(true)
      try {
        console.log('Fetching hawker centres for address:', address);
        const response = await fetch(`/api/hawkers/nearest?address=${encodeURIComponent(address)}`);
        console.log('Response status:', response.status);
        console.log('Response headers:', response.headers.get('content-type'));
        
        const text = await response.text();
        console.log('Raw response:', text);
        
        if (!text || text.trim() === '') {
          throw new Error('Empty response from server');
        }
        
        let data;
        try {
          data = JSON.parse(text);
        } catch (parseError) {
          console.error('Failed to parse JSON:', parseError);
          console.error('Response text was:', text);
          throw new Error('Invalid JSON response from server');
        }

        if (!response.ok) {
          console.error('Error response:', data);
          throw new Error(data.error || 'Failed to fetch hawker centres');
        }

        console.log('Received data:', data);
        console.log('Nearest hawkers:', data.nearestHawkers);
        setCentres(data.nearestHawkers || []);
        setError("");
      } catch (e) {
        console.error("Error fetching hawker centres:", e);
        if (e instanceof TypeError && e.message === 'Failed to fetch') {
          setError('Network error: Unable to connect to the server. Please check your internet connection.');
        } else {
          setError(e instanceof Error ? e.message : "Failed to load hawker centres");
        }
        setCentres([]);
      } finally {
        setLoading(false);
      }
    }
    if (address) fetchData()
  }, [address])

  if (loading) return <div>Loading nearest hawker centres...</div>
  
  return (
    <section className="mt-8 w-full">
      <h2 className="text-2xl font-bold mb-4">🍜 Nearest Hawker Centres</h2>
      {error && <div className="text-red-600 mb-2 p-3 bg-red-50 rounded">{error}</div>}
      {!error && centres.length === 0 && <div className="text-muted-foreground">No hawker centres found nearby.</div>}
      <ul className="space-y-4">
        {centres.map((hawker, index) => (
          <li key={hawker.id} className="flex justify-between items-start border rounded-lg p-4 hover:bg-accent/50 transition-colors">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-xl font-bold text-primary">#{index + 1}</span>
                <span className="font-semibold text-lg">{hawker.name}</span>
              </div>
              <span className="text-sm text-muted-foreground block">{hawker.address}</span>
            </div>
            <div className="flex flex-col items-end ml-4">
              <span className="text-2xl font-bold text-primary">{(hawker.distance/1000).toFixed(2)}</span>
              <span className="text-xs text-muted-foreground">km away</span>
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}

function NearestMRTExits({ address }: { address: string }) {
  const [exits, setExits] = useState<MRTExit[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  useEffect(() => {
    async function fetchData() {
      setLoading(true)
      try {
        console.log('Fetching MRT exits for address:', address);
        const response = await fetch(`/api/mrt/nearest?address=${encodeURIComponent(address)}`);
        
        const text = await response.text();
        
        if (!text || text.trim() === '') {
          throw new Error('Empty response from server');
        }
        
        let data;
        try {
          data = JSON.parse(text);
        } catch (parseError) {
          console.error('Failed to parse JSON:', parseError);
          throw new Error('Invalid JSON response from server');
        }

        if (!response.ok) {
          console.error('Error response:', data);
          throw new Error(data.error || 'Failed to fetch MRT exits');
        }

        console.log('Received MRT data:', data);
        setExits(data.nearestMRTExits || []);
        setError("");
      } catch (e) {
        console.error("Error fetching MRT exits:", e);
        setError(e instanceof Error ? e.message : "Failed to load MRT exits");
        setExits([]);
      } finally {
        setLoading(false);
      }
    }
    if (address) fetchData()
  }, [address])

  if (loading) return <div>Loading nearest MRT exits...</div>
  
  return (
    <section className="mt-8 w-full">
      <h2 className="text-2xl font-bold mb-4">🚇 Nearest MRT Exit</h2>
      {error && <div className="text-red-600 mb-2 p-3 bg-red-50 rounded">{error}</div>}
      {!error && exits.length === 0 && <div className="text-muted-foreground">No MRT exits found nearby.</div>}
      <ul className="space-y-4">
        {exits.slice(0, 1).map((exit, index) => (
          <li key={exit.id} className="flex justify-between items-center border rounded-lg p-4 hover:bg-accent/50 transition-colors">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <span className="font-semibold text-lg">{exit.stationName}</span>
                {exit.exitLetter && (
                  <Badge variant="outline" className="ml-2">Exit {exit.exitLetter}</Badge>
                )}
              </div>
            </div>
            <div className="flex flex-col items-end ml-4">
              <span className="text-2xl font-bold text-primary">{(exit.distance/1000).toFixed(2)}</span>
              <span className="text-xs text-muted-foreground">km away</span>
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}

function NearestPark({ address }: { address: string }) {
  const [park, setPark] = useState<Park | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  useEffect(() => {
    async function fetchData() {
      setLoading(true)
      try {
        console.log('Fetching nearest park for address:', address);
        const response = await fetch(`/api/parks/nearest?address=${encodeURIComponent(address)}`);
        
        const text = await response.text();
        
        if (!text || text.trim() === '') {
          throw new Error('Empty response from server');
        }
        
        let data;
        try {
          data = JSON.parse(text);
        } catch (parseError) {
          console.error('Failed to parse JSON:', parseError);
          throw new Error('Invalid JSON response from server');
        }

        if (!response.ok) {
          console.error('Error response:', data);
          throw new Error(data.error || 'Failed to fetch nearest park');
        }

        console.log('Received park data:', data);
        if (data && data.length > 0) {
          setPark(data[0]);
        }
        setError("");
      } catch (e) {
        console.error("Error fetching nearest park:", e);
        setError(e instanceof Error ? e.message : "Failed to load nearest park");
        setPark(null);
      } finally {
        setLoading(false);
      }
    }
    if (address) fetchData()
  }, [address])

  if (loading) return <div>Loading nearest park...</div>
  
  return (
    <section className="mt-8 w-full">
      <h2 className="text-2xl font-bold mb-4">🏞️ Nearest Park</h2>
      {error && <div className="text-red-600 mb-2 p-3 bg-red-50 rounded">{error}</div>}
      {!error && !park && <div className="text-muted-foreground">No parks found nearby.</div>}
      {park && (
        <div className="flex justify-between items-center border rounded-lg p-4 hover:bg-accent/50 transition-colors">
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <span className="font-semibold text-lg">Fitness Area</span>
            </div>
          </div>
          <div className="flex flex-col items-end ml-4">
            <span className="text-2xl font-bold text-primary">{(park.distance/1000).toFixed(2)}</span>
            <span className="text-xs text-muted-foreground">km away</span>
          </div>
        </div>
      )}
    </section>
  )
}

function NearestGym({ address }: { address: string }) {
  const [gym, setGym] = useState<Gym | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  useEffect(() => {
    async function fetchData() {
      setLoading(true)
      try {
        const response = await fetch(`/api/gyms/nearest?address=${encodeURIComponent(address)}`);
        const text = await response.text();
        if (!text || text.trim() === '') {
          throw new Error('Empty response from server');
        }
        let data;
        try {
          data = JSON.parse(text);
        } catch (parseError) {
          throw new Error('Invalid JSON response from server');
        }
        if (!response.ok) {
          throw new Error(data.error || 'Failed to fetch nearest gym');
        }
        if (data && data.length > 0) {
          setGym(data[0]);
        } else {
          setGym(null);
        }
        setError("");
      } catch (e) {
        setError(e instanceof Error ? e.message : "Failed to load nearest gym");
        setGym(null);
      } finally {
        setLoading(false);
      }
    }
    if (address) fetchData()
  }, [address])

  if (loading) return <div>Loading nearest gym...</div>
  return (
    <section className="mt-8 w-full">
      <h2 className="text-2xl font-bold mb-4">🏋️ Nearest Gym</h2>
      {error && <div className="text-red-600 mb-2 p-3 bg-red-50 rounded">{error}</div>}
      {!error && !gym && <div className="text-muted-foreground">No gyms found nearby.</div>}
      {gym && (
        <div className="flex justify-between items-center border rounded-lg p-4 hover:bg-accent/50 transition-colors">
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <span className="font-semibold text-lg">{gym.gym_name}</span>
            </div>
          </div>
          <div className="flex flex-col items-end ml-4">
            <span className="text-2xl font-bold text-primary">{(gym.distance/1000).toFixed(2)}</span>
            <span className="text-xs text-muted-foreground">km away</span>
          </div>
        </div>
      )}
    </section>
  )
}

export function PropertyDetails({ propertyId }: { propertyId: string }) {
  const [property, setProperty] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [coordinates, setCoordinates] = useState<{lat: number, lon: number} | null>(null)
  const [contactDialogOpen, setContactDialogOpen] = useState(false)
  const router = useRouter()
  const { favourites, toggleFavourite, isFavourite, isLoggedIn } = useFavourites()

  useEffect(() => {
    // Fetch property by ID from backend
    fetch(`${API_BASE_URL}/api/properties/${propertyId}`)
      .then((res) => {
        if (!res.ok) {
          throw new Error('Property not found')
        }
        return res.json()
      })
      .then((data) => {
        setProperty(data)
        setLoading(false)
      })
      .catch((err) => {
        setError(err.message || "Failed to load property details")
        setLoading(false)
      })
  }, [propertyId])

  // Geocode the property address for the minimap
  useEffect(() => {
    if (!property) return
    
    const address = `${getField(property, ["block"])} ${getField(property, ["street_name"])}, ${getField(property, ["town"])}, Singapore`
    
    async function geocodeAddress() {
      try {
        const response = await fetch(
          `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(address)}&format=json&limit=1&countrycodes=sg`,
          {
            headers: {
              'User-Agent': 'HomeCast/1.0'
            }
          }
        )
        const data = await response.json()
        if (data && data.length > 0) {
          setCoordinates({
            lat: parseFloat(data[0].lat),
            lon: parseFloat(data[0].lon)
          })
        }
      } catch (err) {
        console.error('Failed to geocode address for minimap:', err)
      }
    }
    
    geocodeAddress()
  }, [property])

  if (loading) return <div>Loading...</div>
  if (error || !property) return <div className="text-red-600">{error || "Property not found"}</div>

  // Compose address for geocoding - use just block and street name for better results
  const block = getField(property, ["block"])
  const street = getField(property, ["street_name"])
  const address = property ? `${block} ${street}, Singapore` : ""

  return (
    <div className="min-h-screen w-full flex flex-col items-center px-4 py-12 bg-background">
      <div className="w-full max-w-7xl">
        <Button 
          variant="outline" 
          onClick={() => router.back()} 
          className="w-fit mb-4"
        >
          ← Back to Properties
        </Button>
        
        <div className="flex flex-row gap-4 justify-center">
          {/* Left Column: Property Info, Image, Map, and Amenities - Centered */}
          <div className="flex-shrink-0">
            <div className="w-full max-w-4xl">
              {/* Property Info and Image Row */}
              <div className="flex flex-col md:flex-row gap-4 mb-8">
                {/* Left: Basic Info */}
                <div className="flex-1 flex flex-col gap-4">
                  <h1 className="text-4xl font-bold text-foreground mb-2">
                    {getField(property, ["block"])} {getField(property, ["street_name"])} ({getField(property, ["town"]).toString().toUpperCase()})
                  </h1>
                  <div className="text-base text-muted-foreground mb-2">{getField(property, ["storey_range"])} | {getField(property, ["remaining_lease"])} lease</div>
                  <div className="flex items-center gap-6 text-lg text-muted-foreground mb-2">
                    <div className="flex items-center gap-2">
                      <Bed className="h-5 w-5" />
                      <span>{getBedrooms(getField(property, ["flat_type"]))} Bedrooms</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Bath className="h-5 w-5" />
                      <span>{getBathrooms(getField(property, ["flat_type"]))} Bathrooms</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Maximize className="h-5 w-5" />
                      <span>{getField(property, ["floor_area_sqm"])} sqm</span>
                    </div>
                    <Badge variant="secondary">{getField(property, ["flat_type"])} </Badge>
                  </div>
                  <div className="text-3xl font-bold text-foreground mt-2">${Number(getField(property, ["price", "resale_price"]))?.toLocaleString("en-SG")}</div>
                  <div className="text-base text-muted-foreground mt-2">
                    Transaction Month: {getField(property, ["month"])}<br />
                    Town: {getField(property, ["town"])}<br />
                    Lease Commence Year: {getField(property, ["lease_commence_date"])}
                  </div>
                </div>

                {/* Right: Thumbnail and Buttons */}
                <div className="flex-shrink-0 flex flex-col items-center gap-4 justify-center">
                  <img 
                    src="/luxury-apartment-building.png" 
                    alt="Property thumbnail" 
                    className="object-cover rounded-lg" 
                    style={{ width: 280, height: 200, minWidth: 220, minHeight: 180 }} 
                  />
                  <Button 
                    className={`w-full ${
                      isFavourite(propertyId)
                        ? ''
                        : 'bg-red-500 hover:bg-red-600 text-white border-red-600'
                    }`}
                    size="lg" 
                    variant={isFavourite(propertyId) ? "default" : "outline"}
                    onClick={() => {
                      if (!isLoggedIn()) {
                        router.push('/login')
                      } else {
                        toggleFavourite(propertyId)
                      }
                    }}
                  >
                    <Heart className={`h-5 w-5 mr-2 ${isFavourite(propertyId) ? 'fill-current' : ''}`} />
                    {isFavourite(propertyId) ? 'Remove from Favourites' : 'Add to Favourites'}
                  </Button>
                </div>
              </div>

              {/* Contact Agent Dialog */}
              <ContactAgentDialog
                open={contactDialogOpen}
                onOpenChange={setContactDialogOpen}
                propertyAddress={`${getField(property, ["block"])} ${getField(property, ["street_name"])}, ${getField(property, ["town"])}`}
                propertyId={propertyId}
                agentId={property.agent_id || 1}
              />

              {/* MiniMap Section */}
              {coordinates && (
                <div className="mt-8 mb-8">
                  <h2 className="text-2xl font-bold mb-4">📍 Location Map</h2>
                  <MiniMap lat={coordinates.lat} lon={coordinates.lon} />
                </div>
              )}

              {/* Amenities Section */}
              <div>
                {/* Nearest MRT Exit Section */}
                {property && (
                  <NearestMRTExits address={address} />
                )}
                {/* Nearest Hawker Centres Section */}
                {property && (
                  <NearestHawkerCentres address={address} />
                )}
                {/* Nearest Clinic Section */}
                {property && (
                  <NearestClinic address={address} />
                )}
                {/* Nearest Schools Section */}
                {property && (
                  <NearestSchools address={address} />
                )}
                {/* Nearest Park Section */}
                {property && (
                  <NearestPark address={address} />
                )}
                {/* Nearest Gym Section */}
                {property && (
                  <NearestGym address={address} />
                )}
              </div>
            </div>
          </div>

          {/* Right Column: Agent Card - Standalone */}
          <div className="flex-shrink-0">
            <Card className="p-6 border-2" style={{ width: 320, minHeight: 420 }}>
              <div className="space-y-4">
                <div className="flex flex-col items-center gap-4">
                  <div className="h-20 w-20 rounded-full bg-primary/10 flex items-center justify-center">
                    <span className="text-3xl font-bold text-primary">
                      {property?.agent?.name ? property.agent.name.charAt(0).toUpperCase() : 'W'}
                    </span>
                  </div>
                  <div className="text-center">
                    <h3 className="text-xl font-semibold text-foreground">
                      {property?.agent?.name || 'Wei Jie'}
                    </h3>
                    <p className="text-sm text-muted-foreground mt-1">Property Agent</p>
                  </div>
                </div>
                <div className="border-t pt-4">
                  <div className="space-y-3 text-sm">
                    <div className="flex items-start gap-2 text-muted-foreground">
                      <span className="flex-shrink-0">📧</span>
                      <span className="break-all">{property?.agent?.email || 'wei.jie@homecast.com'}</span>
                    </div>
                    <div className="flex items-start gap-2 text-muted-foreground">
                      <span className="flex-shrink-0">📱</span>
                      <span>{property?.agent?.phone_number || '+65 9123 4567'}</span>
                    </div>
                    <div className="flex items-start gap-2 text-muted-foreground">
                      <span className="flex-shrink-0">🆔</span>
                      <div className="flex flex-col">
                        <span className="text-xs text-muted-foreground/70">License ID</span>
                        <span className="font-medium text-foreground">{property?.agent?.license_id || 'L1234567A'}</span>
                      </div>
                    </div>
                  </div>
                </div>
                <Button 
                  className="w-full mt-4" 
                  size="lg" 
                  variant="default"
                  onClick={() => {
                    if (!isLoggedIn()) {
                      router.push('/login')
                    } else {
                      setContactDialogOpen(true)
                    }
                  }}
                >
                  Contact Agent
                </Button>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
