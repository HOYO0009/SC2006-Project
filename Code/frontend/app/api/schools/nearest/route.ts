import { NextRequest, NextResponse } from 'next/server';
import pool from '@/lib/db-pool';
import { geocodeAddress } from '@/lib/geocode';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const address = searchParams.get('address');

    if (!address) {
      return NextResponse.json(
        { error: 'Address parameter is required' },
        { status: 400 }
      );
    }

    // Geocode the property address using Nominatim
    const geocodeResult = await geocodeAddress(address);

    if (!geocodeResult) {
      return NextResponse.json(
        { error: 'Could not geocode the address. Please try again later.' },
        { status: 404 }
      );
    }

    const propertyLat = geocodeResult.lat;
    const propertyLon = geocodeResult.lon;

    // Find top 3 nearest schools using Haversine formula
    const connection = await pool.getConnection();
    try {
      const [rows] = await connection.query(
        `SELECT 
          school_name,
          address,
          postal_code,
          latitude,
          longitude,
          (6371000 * acos(
            cos(radians(?)) * cos(radians(latitude)) * 
            cos(radians(longitude) - radians(?)) + 
            sin(radians(?)) * sin(radians(latitude))
          )) AS distance
        FROM schools
        WHERE latitude IS NOT NULL AND longitude IS NOT NULL
        ORDER BY distance ASC
        LIMIT 3`,
        [propertyLat, propertyLon, propertyLat]
      );

      return NextResponse.json({ nearestSchools: rows });
    } finally {
      connection.release();
    }
  } catch (error) {
    console.error('Error finding nearest schools:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
