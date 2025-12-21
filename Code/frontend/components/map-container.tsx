"use client"

import { MapContainer as LeafletMapContainer, TileLayer, Marker as LeafletMarker, Popup, useMap } from "react-leaflet"
import MarkerClusterGroup from "react-leaflet-cluster"
import "leaflet/dist/leaflet.css"
import "./map-container.css"
import L from "leaflet"
import { useCallback, useEffect, useRef, memo } from "react"

// Define custom components with proper types
const MapContainer = LeafletMapContainer as any
const Marker = LeafletMarker as any

// Custom modern black marker icon using the provided SVG
const customIcon = L.divIcon({
  html: `
    <svg width="30" height="40" viewBox="0 0 384 512" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M172.268 501.67C26.97 291.031 0 269.413 0 192 0 85.961 85.961 0 192 0s192 85.961 192 192c0 77.413-26.97 99.031-172.268 309.67-9.535 13.774-29.93 13.773-39.464 0zM192 272c44.183 0 80-35.817 80-80s-35.817-80-80-80-80 35.817-80 80 35.817 80 80 80z" fill="#1a1a1a"/>
    </svg>
  `,
  className: 'custom-marker-icon',
  iconSize: [30, 40],
  iconAnchor: [15, 40],
  popupAnchor: [0, -40],
})

// Fix leaflet marker icon for React/Next.js
if (typeof window !== "undefined" && L && L.Icon && L.Icon.Default) {
  delete (L.Icon.Default.prototype as any)._getIconUrl
  L.Icon.Default.mergeOptions({
    iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
    iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
    shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  })
}

interface Property {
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
}

interface MapContainerProps {
  properties: Property[]
  selectedProperty: Property | null
  onPropertySelect: (property: Property | null) => void
  loading: boolean
}

export function MapContainerComponent({
  properties,
  selectedProperty,
  onPropertySelect,
  loading,
}: MapContainerProps) {
  const initialCenter: [number, number] = [1.3521, 103.8198]
  const initialZoom = 13 // Better zoom level
  const mapRef = useRef<any>(null)
  const scrollTimeoutRef = useRef<NodeJS.Timeout | null>(null)

  // Memoize cluster icon creation
  const createClusterCustomIcon = useCallback((cluster: any) => {
    const count = cluster.getChildCount()
    let size = 'small'
    if (count > 100) size = 'large'
    else if (count > 50) size = 'medium'
    
    return L.divIcon({
      html: `<div><span>${count}</span></div>`,
      className: `marker-cluster marker-cluster-${size}`,
      iconSize: L.point(36, 36, true),
    })
  }, [])

  // Optimize scroll performance by temporarily disabling marker interactions
  useEffect(() => {
    if (!mapRef.current) return

    const map = mapRef.current
    let isScrolling = false
    let isDragging = false
    let isMoving = false

    const disableMarkers = () => {
      const container = map.getContainer()
      container.classList.add('dragging-map')
    }

    const enableMarkers = () => {
      const container = map.getContainer()
      container.classList.remove('dragging-map')
    }

    const handleWheelStart = () => {
      if (!isScrolling) {
        isScrolling = true
        disableMarkers()
      }

      if (scrollTimeoutRef.current) {
        clearTimeout(scrollTimeoutRef.current)
      }

      scrollTimeoutRef.current = setTimeout(() => {
        isScrolling = false
        if (!isDragging && !isMoving) {
          enableMarkers()
        }
      }, 100)
    }

    const handleDragStart = () => {
      isDragging = true
      isMoving = true
      disableMarkers()
    }

    const handleDragEnd = () => {
      isDragging = false
      if (!isScrolling && !isMoving) {
        setTimeout(enableMarkers, 50)
      }
    }

    const handleMoveStart = () => {
      isMoving = true
      disableMarkers()
    }

    const handleMoveEnd = () => {
      isMoving = false
      if (!isDragging && !isScrolling) {
        setTimeout(enableMarkers, 50)
      }
    }

    map.on('wheel', handleWheelStart)
    map.on('movestart', handleMoveStart)
    map.on('moveend', handleMoveEnd)
    map.on('zoomstart', handleWheelStart)
    map.on('dragstart', handleDragStart)
    map.on('dragend', handleDragEnd)

    return () => {
      if (scrollTimeoutRef.current) {
        clearTimeout(scrollTimeoutRef.current)
      }
      map.off('wheel', handleWheelStart)
      map.off('movestart', handleMoveStart)
      map.off('moveend', handleMoveEnd)
      map.off('zoomstart', handleWheelStart)
      map.off('dragstart', handleDragStart)
      map.off('dragend', handleDragEnd)
      enableMarkers()
    }
  }, [])

  useEffect(() => {
    if (selectedProperty && mapRef.current) {
      // Get current zoom level
      const currentZoom = mapRef.current.getZoom()
      // Move to selected property while maintaining current zoom
      mapRef.current.setView([selectedProperty.latitude, selectedProperty.longitude], currentZoom, { animate: true })
    }
  }, [selectedProperty])

  const handleMarkerClick = useCallback(
    (property: Property, event: any) => {
      event.originalEvent?.stopPropagation()
      onPropertySelect(property)
    },
    [onPropertySelect]
  )

  return (
    <div className="relative flex-1 h-full overflow-hidden">
      {loading && (
        <div className="absolute top-4 left-1/2 transform -translate-x-1/2 z-[1000] bg-white px-4 py-2 rounded-lg shadow-lg">
          <p className="text-sm font-medium">Loading properties...</p>
        </div>
      )}
      
      <MapContainer
        center={initialCenter}
        zoom={initialZoom}
        style={{ height: "100%", width: "100%" }}
        scrollWheelZoom={{ sensitivity: 1.5, smoothWheelZoom: true }}
        ref={mapRef}
        attributionControl={true}
        zoomAnimation={true}
        fadeAnimation={false}
        markerZoomAnimation={false}
        preferCanvas={true}
        zoomControl={true}
        doubleClickZoom={true}
        keyboard={true}
        wheelDebounceTime={20}
        wheelPxPerZoomLevel={180}
        zoomSnap={0.25}
        zoomDelta={0.25}
        inertia={true}
        inertiaDeceleration={3000}
        inertiaMaxSpeed={1500}
        worldCopyJump={false}
        maxBoundsViscosity={0.0}
      >
        <TileLayer
          url="https://www.onemap.gov.sg/maps/tiles/Default/{z}/{x}/{y}.png"
          // @ts-ignore - attribution property is valid but type definitions are incorrect
          attribution='<div style="display:flex;align-items:center;background:white;padding:4px 8px;border-radius:4px;box-shadow:0 1px 3px rgba(0,0,0,0.1);"><img src="https://www.onemap.gov.sg/web-assets/images/logo/om_logo.png" style="height:20px;width:20px;margin-right:8px"/> <span>&copy; <a href="https://www.onemap.gov.sg/" style="color:#0066cc;text-decoration:none">OneMap</a> | <a href="https://www.sla.gov.sg/" style="color:#0066cc;text-decoration:none">Singapore Land Authority</a></span></div>'
          maxZoom={19}
          minZoom={11}
          keepBuffer={2}
          updateWhenIdle={false}
          updateWhenZooming={false}
          updateInterval={100}
        />

        {/* @ts-ignore */}
        <MarkerClusterGroup
          chunkedLoading
          chunkInterval={50}
          chunkDelay={10}
          chunkProgress={null}
          maxClusterRadius={80}
          spiderfyOnMaxZoom={true}
          showCoverageOnHover={false}
          zoomToBoundsOnClick={true}
          iconCreateFunction={createClusterCustomIcon}
          animate={false}
          animateAddingMarkers={false}
          disableClusteringAtZoom={18}
          removeOutsideVisibleBounds={true}
          spiderfyDistanceMultiplier={1}
          singleMarkerMode={false}
        >
          {properties.map((property: Property) => (
            <Marker
              key={property.id}
              position={[property.latitude, property.longitude] as [number, number]}
              icon={customIcon}
              eventHandlers={{
                click: (e: any) => handleMarkerClick(property, e),
              }}
            >
              <Popup>
                <div className="text-sm">
                  <b>{property.block} {property.street_name}</b>
                  <br />
                  {property.town.toUpperCase()}
                  <br />
                  <b>Price:</b> ${property.resale_price.toLocaleString("en-SG")}
                </div>
              </Popup>
            </Marker>
          ))}
        </MarkerClusterGroup>
      </MapContainer>
    </div>
  )
}