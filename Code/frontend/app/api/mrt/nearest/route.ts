import { NextRequest, NextResponse } from 'next/server';
import pool from '@/lib/db-pool';
import { geocodeAddress } from '@/lib/geocode';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const address = searchParams.get('address');

  if (!address) {
    return NextResponse.json({ error: 'Address is required' }, { status: 400 });
  }

  try {
    console.log('Finding nearest MRT exits for address:', address);

    // Step 1: Geocode the property address using Nominatim
    const geocodeResult = await geocodeAddress(address);

    if (!geocodeResult) {
      return NextResponse.json(
        { error: 'Could not geocode the address. Please try again later.' },
        { status: 404 }
      );
    }

    const propertyLat = geocodeResult.lat;
    const propertyLon = geocodeResult.lon;
    console.log('Property geocoded to:', propertyLat, propertyLon);

    // Step 2: Find nearest MRT exit using Haversine formula
    const connection = await pool.getConnection();
    try {
      const [rows] = await connection.execute(
        `SELECT 
          id, 
          exit_code, 
          station_name, 
          exit_letter, 
          latitude, 
          longitude,
          (
            6371000 * acos(
              cos(radians(?)) * cos(radians(latitude)) * cos(radians(longitude) - radians(?)) +
              sin(radians(?)) * sin(radians(latitude))
            )
          ) AS distance_m
        FROM mrt_exits
        ORDER BY distance_m ASC
        LIMIT 1`,
        [propertyLat, propertyLon, propertyLat]
      );

      const nearestMRTExits = (rows as any[]).map(row => ({
        id: row.id,
        exitCode: row.exit_code,
        stationName: row.station_name,
        exitLetter: row.exit_letter,
        latitude: parseFloat(row.latitude),
        longitude: parseFloat(row.longitude),
        distance: parseFloat(row.distance_m)
      }));

      console.log(`Found ${nearestMRTExits.length} nearest MRT exits`);
      return NextResponse.json({ nearestMRTExits });
    } finally {
      connection.release();
    }
  } catch (error) {
    console.error('Error finding nearest MRT exits:', error);
    return NextResponse.json({ 
      error: 'Failed to find nearest MRT exits',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}
