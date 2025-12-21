import { NextResponse } from 'next/server';
import pool from '@/backend/db';
import axios from 'axios';

// Sleep function to respect Nominatim's rate limit
const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

// Geocode an address using Nominatim
async function geocodeAddress(address: string): Promise<{ lat: number; lon: number } | null> {
  try {
    const searchQuery = `${address} Singapore`.replace(/\s+/g, '+');
    const response = await axios.get(`https://nominatim.openstreetmap.org/search`, {
      params: {
        q: searchQuery,
        format: 'json',
        limit: 1
      },
      headers: {
        'User-Agent': 'HomeCast/1.0'
      }
    });

    if (response.data?.length > 0) {
      const result = response.data[0];
      return {
        lat: parseFloat(result.lat),
        lon: parseFloat(result.lon)
      };
    }
  } catch (error) {
    console.error('Geocoding error for address:', address, error);
  }
  return null;
}

export async function GET() {
  const connection = await pool.getConnection();
  
  try {
    // 1. Fetch hawker centres from data.gov.sg
    const DATASET_ID = "d_68a42f09f350881996d83f9cd73ab02f";
    const response = await axios.get(
      `https://data.gov.sg/api/action/datastore_search?resource_id=${DATASET_ID}`
    );

    if (!response.data?.result?.records) {
      return NextResponse.json({ error: 'No hawker centres found' }, { status: 404 });
    }

    const hawkers = response.data.result.records;
    console.log(`Found ${hawkers.length} hawker centres`);

    // Clear existing table
    await connection.execute('TRUNCATE TABLE hawker_centres;');

    // Process each hawker centre
    let processed = 0;
    for (const hawker of hawkers) {
      try {
        // Geocode address
        await sleep(1000); // Respect Nominatim's rate limit
        const coords = await geocodeAddress(hawker.address_myenv);

        if (coords) {
          // Store in database
          await connection.execute(
            'INSERT INTO hawker_centres (name, address, latitude, longitude) VALUES (?, ?, ?, ?)',
            [hawker.name, hawker.address_myenv, coords.lat, coords.lon]
          );
          processed++;
        }
      } catch (error) {
        console.error(`Error processing hawker centre ${hawker.name}:`, error);
      }
    }

    return NextResponse.json({
      success: true,
      processed,
      total: hawkers.length
    });

  } catch (error) {
    console.error('Error updating hawker centre data:', error);
    return NextResponse.json({ 
      error: 'Failed to update hawker centre data',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  } finally {
    connection.release();
  }
}