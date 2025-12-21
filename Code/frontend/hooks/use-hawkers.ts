import { useState } from 'react';

interface HawkerCentre {
  id: number;
  name: string;
  address: string;
  latitude: number;
  longitude: number;
  distance: number;
}

interface PropertyLocation {
  address: string;
  latitude: number;
  longitude: number;
}

interface UseHawkersResult {
  nearestHawkers: HawkerCentre[];
  propertyLocation: PropertyLocation | null;
  isLoading: boolean;
  error: string | null;
  fetchNearestHawkers: (address: string) => Promise<void>;
}

export function useHawkers(): UseHawkersResult {
  const [nearestHawkers, setNearestHawkers] = useState<HawkerCentre[]>([]);
  const [propertyLocation, setPropertyLocation] = useState<PropertyLocation | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchNearestHawkers = async (address: string) => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch(`/api/hawkers/nearest?address=${encodeURIComponent(address)}`);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to fetch hawker centres');
      }

      setNearestHawkers(data.nearestHawkers);
      setPropertyLocation(data.property);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setIsLoading(false);
    }
  };

  return {
    nearestHawkers,
    propertyLocation,
    isLoading,
    error,
    fetchNearestHawkers
  };
}