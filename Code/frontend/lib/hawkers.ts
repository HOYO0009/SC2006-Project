import axios from 'axios';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// Sleep function to respect Nominatim's rate limit
const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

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

async function fetchAndStoreHawkerCentres() {
  try {
    console.log('Starting hawker centre data update...');
    
    // 1. Fetch hawker centres from data.gov.sg
    const DATASET_ID = "d_68a42f09f350881996d83f9cd73ab02f";
    const response = await axios.get(
      `https://data.gov.sg/api/action/datastore_search?resource_id=${DATASET_ID}`
    );

    if (!response.data?.result?.records) {
      throw new Error('No hawker centres found in the API response');
    }

    const hawkers = response.data.result.records as HawkerCentre[];
    console.log(`Found ${hawkers.length} hawker centres`);

    // 2. Process each hawker centre
    let processed = 0;
    for (const hawker of hawkers) {
      try {
        // Check if hawker centre already exists
        const existing = await prisma.hawkerCentre.findFirst({
          where: {
            name: hawker.name,
            address: hawker.address_myenv
          }
        });

        if (!existing) {
          // Geocode address
          await sleep(1000); // Respect rate limit
          const coords = await geocodeAddress(hawker.address_myenv);
          
          if (coords) {
            // Store in database
            await prisma.hawkerCentre.create({
              data: {
                name: hawker.name,
                address: hawker.address_myenv,
                latitude: coords.lat,
                longitude: coords.lon
              }
            });
            processed++;
            console.log(`Processed ${processed}/${hawkers.length}: ${hawker.name}`);
          } else {
            console.error(`Failed to geocode address for: ${hawker.name}`);
          }
        } else {
          console.log(`Skipping existing hawker centre: ${hawker.name}`);
        }
      } catch (error) {
        console.error(`Error processing hawker centre ${hawker.name}:`, error);
      }
    }

    console.log(`Successfully processed ${processed} new hawker centres`);
  } catch (error) {
    console.error('Error updating hawker centre data:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

// Export for use in API routes
export { fetchAndStoreHawkerCentres };

// Run if called directly
if (require.main === module) {
  fetchAndStoreHawkerCentres()
    .then(() => console.log('Finished updating hawker centre data'))
    .catch(console.error);
}