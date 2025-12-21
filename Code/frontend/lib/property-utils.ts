// Shared property helper functions and types

export interface Property {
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

/**
 * Get the first defined value from an object for a list of possible keys
 */
export function getField(obj: Record<string, unknown>, keys: string[]): string {
  for (const k of keys) {
    if (obj[k] !== undefined) return String(obj[k])
  }
  return "-"
}

/**
 * Extract bedrooms from flat_type (e.g. "3 ROOM" => "3")
 */
export function getBedrooms(flatType: string): string {
  const match = /([0-9]+)/.exec(flatType || "")
  return match ? match[1] : "-"
}

/**
 * Derive bathrooms from flat_type
 * Most HDBs have 2 bathrooms except 1/2 room (1 bath)
 */
export function getBathrooms(flatType: string): string {
  if (!flatType) return "-"
  if (/1 ROOM|2 ROOM/i.test(flatType)) return "1"
  return "2"
}
