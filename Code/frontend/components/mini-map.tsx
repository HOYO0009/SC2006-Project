"use client"
import { MapContainer as LeafletMapContainer, TileLayer, Marker as LeafletMarker } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// Define custom components with proper types (same as map-container.tsx)
const MapContainer = LeafletMapContainer as any;
const Marker = LeafletMarker as any;

// Fix leaflet marker icon for React/Next.js (same as map-container.tsx)
if (typeof window !== "undefined" && L && L.Icon && L.Icon.Default) {
  delete (L.Icon.Default.prototype as any)._getIconUrl;
  L.Icon.Default.mergeOptions({
    iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
    iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
    shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  });
}

export default function MiniMap({ lat, lon }: { lat: number, lon: number }) {
  if (!lat || !lon) {
    console.log('MiniMap: No coordinates provided', { lat, lon });
    return null;
  }

  console.log('MiniMap: Rendering with coordinates', { lat, lon });

  const position: [number, number] = [lat, lon];

  return (
    <div className="w-full rounded-lg overflow-hidden border" style={{ height: 220 }}>
      {/* @ts-ignore */}
      <MapContainer
        center={position}
        zoom={16}
        scrollWheelZoom={false}
        style={{ width: '100%', height: '100%' }}
        dragging={false}
        doubleClickZoom={false}
        zoomControl={false}
        attributionControl={false}
      >
        {/* @ts-ignore */}
        <TileLayer
          url="https://www.onemap.gov.sg/maps/tiles/Default/{z}/{x}/{y}.png"
          // @ts-ignore
          maxZoom={19}
          // @ts-ignore
          minZoom={11}
        />
        {/* @ts-ignore */}
        <Marker position={position} />
      </MapContainer>
    </div>
  );
}
