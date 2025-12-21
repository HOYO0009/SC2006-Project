import { NextResponse } from 'next/server';
import pool from '../../db';
import axios from 'axios';

interface HawkerCentre {
  name: string;
  address_myenv: string;
}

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
        'User-Agent': 'HomeCast/1.0 (wlee131@e.ntu.edu.sg)'
      }
    });

    await new Promise(resolve => setTimeout(resolve, 1000)); // Respect rate limit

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

export async function GET(request: Request) {
  const connection = await pool.getConnection();
  
  try {
    // Fetch hawker centres from data.gov.sg
    const DATASET_ID = "d_68a42f09f350881996d83f9cd73ab02f";
    const response = await axios.get(
      `https://data.gov.sg/api/action/datastore_search?resource_id=${DATASET_ID}`
    );

    if (!response.data?.result?.records) {
      return NextResponse.json({ error: 'No hawker centres found' }, { status: 404 });
    }

    const hawkers = response.data.result.records as HawkerCentre[];
    console.log(`Found ${hawkers.length} hawker centres`);

    // Clear existing data
    await connection.query('TRUNCATE TABLE hawker_centres');

    // Process each hawker centre
    let processed = 0;
    for (const hawker of hawkers) {
      try {
        const coords = await geocodeAddress(hawker.address_myenv);
        if (coords) {
          await connection.query(
            'INSERT INTO hawker_centres (name, address, latitude, longitude) VALUES (?, ?, ?, ?)',
            [hawker.name, hawker.address_myenv, coords.lat, coords.lon]
          );
          processed++;
          console.log(`Processed ${processed}/${hawkers.length}: ${hawker.name}`);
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
    console.error('Error syncing hawker centres:', error);
    return NextResponse.json({ 
      error: 'Failed to sync hawker centres',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  } finally {
    connection.release();
  }
}