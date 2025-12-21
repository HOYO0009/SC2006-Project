import { NextResponse } from 'next/server';
import pool from '@/lib/db-pool';
import { geocodeAddress } from '@/lib/geocode';

export const revalidate = 3600; // Cache responses for 1 hour

export async function GET(request: Request) {
  const connection = await pool.getConnection();
  
  try {
    const { searchParams } = new URL(request.url);
    const address = searchParams.get('address');
    
    if (!address) {
      return NextResponse.json({ error: 'Address is required' }, { status: 400 });
    }

    // 1. Convert address to coordinates using Nominatim API
    console.log('Geocoding address:', address);
    const formattedAddress = address.includes('Singapore') ? address : `${address} Singapore`;
    
    const geocodeResult = await geocodeAddress(formattedAddress);

    if (!geocodeResult) {
      return NextResponse.json(
        { error: 'Could not geocode the address. Please try again later.' },
        { status: 404 }
      );
    }

    const coords = {
      latitude: geocodeResult.lat,
      longitude: geocodeResult.lon
    };

    // 2. Find nearest hawker centres using Haversine formula directly in MySQL

    const [hawkers] = await connection.query(`
      SELECT 
        id,
        name, 
        address_myenv as address,
        latitude,
        longitude,
        (
          6371 * acos(
            cos(radians(?)) * cos(radians(latitude)) * cos(radians(longitude) - radians(?))
            + sin(radians(?)) * sin(radians(latitude))
          )
        ) AS distance_km
      FROM hawker_centres
      HAVING distance_km IS NOT NULL
      ORDER BY distance_km
      LIMIT 3
    `, [coords.latitude, coords.longitude, coords.latitude]);

    const nearestHawkers = (hawkers as any[]).map(hawker => ({
      id: hawker.id,
      name: hawker.name,
      address: hawker.address,
      latitude: hawker.latitude,
      longitude: hawker.longitude,
      distance: Math.round(hawker.distance_km * 1000) // Convert km to meters
    }));

    return NextResponse.json({
      property: {
        address,
        ...coords
      },
      nearestHawkers
    });

  } catch (error) {
    console.error('Error:', error);
    const errorMessage = error instanceof Error ? error.message : 'Internal server error';
    return NextResponse.json({ error: errorMessage }, { status: 500 });
  } finally {
    connection.release();
  }
}