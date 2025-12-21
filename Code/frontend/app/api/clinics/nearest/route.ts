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

    // Find nearest clinic using Haversine formula
    const connection = await pool.getConnection();
    try {
      const [rows] = await connection.query(
        `SELECT 
          clinic_name,
          latitude,
          longitude,
          (6371000 * acos(
            cos(radians(?)) * cos(radians(latitude)) * 
            cos(radians(longitude) - radians(?)) + 
            sin(radians(?)) * sin(radians(latitude))
          )) AS distance
        FROM clinics
        ORDER BY distance ASC
        LIMIT 1`,
        [propertyLat, propertyLon, propertyLat]
      );

      return NextResponse.json(rows);
    } finally {
      connection.release();
    }
  } catch (error) {
    console.error('Error finding nearest clinic:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
