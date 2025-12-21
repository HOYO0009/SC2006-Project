// scripts/autoSyncProperties.js
// Fetch property data from Data.gov.sg API and store in DB

const mysql = require('mysql2/promise');
const fetch = require('node-fetch');

async function fetchAllProperties() {
  const datasetId = 'f1765b54-a209-4718-8d38-a39237f502b3'; // HDB resale full dataset
  let allProperties = [];
  let limit = 1000; // Max per request
  let offset = 0;
  let total = null;
  const maxProperties = 10000; // Limit total properties to import

  console.log('Fetching properties from Data.gov.sg API...');
  
  while (allProperties.length < maxProperties) {
    const url = `https://data.gov.sg/api/action/datastore_search?resource_id=${datasetId}&limit=${limit}&offset=${offset}`;
    const response = await fetch(url);
    if (!response.ok) throw new Error('Failed to fetch property data');
    const data = await response.json();
    
    if (total === null) {
      total = data.result.total;
      console.log(`Total properties available: ${total}`);
      console.log(`Limiting import to: ${maxProperties} properties`);
    }
    
    const records = data.result.records || [];
    allProperties = allProperties.concat(records);
    console.log(`Fetched ${allProperties.length} / ${maxProperties} properties...`);
    
    if (records.length === 0) break;
    offset += limit;
  }
  
  // Trim to exactly maxProperties if we fetched more
  return allProperties.slice(0, maxProperties);
}

async function main() {
  const properties = await fetchAllProperties();
  console.log(`Successfully fetched ${properties.length} properties from API`);

  // Town center coordinates for generating property coordinates
  const townCoordinates = {
    'ANG MO KIO': { lat: 1.3691, lon: 103.8454 },
    'BEDOK': { lat: 1.3236, lon: 103.9273 },
    'BISHAN': { lat: 1.3526, lon: 103.8352 },
    'BUKIT BATOK': { lat: 1.3590, lon: 103.7637 },
    'BUKIT MERAH': { lat: 1.2818, lon: 103.8239 },
    'BUKIT PANJANG': { lat: 1.3774, lon: 103.7718 },
    'BUKIT TIMAH': { lat: 1.3294, lon: 103.7923 },
    'CENTRAL AREA': { lat: 1.2897, lon: 103.8501 },
    'CHOA CHU KANG': { lat: 1.3840, lon: 103.7470 },
    'CLEMENTI': { lat: 1.3162, lon: 103.7649 },
    'GEYLANG': { lat: 1.3201, lon: 103.8918 },
    'HOUGANG': { lat: 1.3612, lon: 103.8864 },
    'JURONG EAST': { lat: 1.3329, lon: 103.7436 },
    'JURONG WEST': { lat: 1.3404, lon: 103.7090 },
    'KALLANG/WHAMPOA': { lat: 1.3104, lon: 103.8654 },
    'MARINE PARADE': { lat: 1.3020, lon: 103.9060 },
    'PASIR RIS': { lat: 1.3721, lon: 103.9474 },
    'PUNGGOL': { lat: 1.4043, lon: 103.9024 },
    'QUEENSTOWN': { lat: 1.2942, lon: 103.7861 },
    'SEMBAWANG': { lat: 1.4491, lon: 103.8185 },
    'SENGKANG': { lat: 1.3868, lon: 103.8914 },
    'SERANGOON': { lat: 1.3554, lon: 103.8679 },
    'TAMPINES': { lat: 1.3496, lon: 103.9568 },
    'TOA PAYOH': { lat: 1.3343, lon: 103.8563 },
    'WOODLANDS': { lat: 1.4382, lon: 103.7891 },
    'YISHUN': { lat: 1.4304, lon: 103.8350 }
  };

  // Helper function to generate coordinates
  const generateCoordinates = (town) => {
    const coords = townCoordinates[town?.toUpperCase()];
    if (!coords) {
      // Default to Singapore center if town not found
      return { lat: 1.3521, lon: 103.8198 };
    }
    // Add random offset (±0.01 degrees ≈ ±1km)
    const lat = coords.lat + (Math.random() * 0.02 - 0.01);
    const lon = coords.lon + (Math.random() * 0.02 - 0.01);
    return { lat, lon };
  };

  // Setup MySQL connection
  const pool = mysql.createPool({
    host: 'localhost',
    user: 'root',
    password: process.env.MYSQL_PASSWORD || '',
    database: 'homecast',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
  });
  
  const connection = await pool.getConnection();
  await connection.query('DELETE FROM properties'); // Clear table before insert

  let inserted = 0;
  let skipped = 0;
  const total = properties.length;
  
  for (let i = 0; i < properties.length; i++) {
    const prop = properties[i];
    const current = i + 1;
    
    // Generate coordinates for this property
    const coords = generateCoordinates(prop.town);
    
    try {
      await connection.query(
        `INSERT INTO properties 
        (agent_id, property_type, month, town, flat_type, block, street_name, storey_range, floor_area_sqm, 
         flat_model, lease_commence_date, remaining_lease, resale_price, latitude, longitude) 
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          1, // Default agent_id
          'HDB', // Default property_type for HDB resale data
          prop.month || null,
          prop.town || null,
          prop.flat_type || null,
          prop.block || null,
          prop.street_name || null,
          prop.storey_range || null,
          prop.floor_area_sqm || null,
          prop.flat_model || null,
          prop.lease_commence_date || null,
          prop.remaining_lease || null,
          prop.resale_price || prop.price || null,
          coords.lat,
          coords.lon
        ]
      );
      inserted++;
      if (current % 100 === 0 || current === total) {
        console.log(`[${current} / ${total}] ${prop.block} ${prop.street_name}, ${prop.town} (${coords.lat.toFixed(4)}, ${coords.lon.toFixed(4)})`);
      }
    } catch (err) {
      console.error(`Failed to insert property ${current}:`, err.message);
      skipped++;
    }
  }

  connection.release();
  console.log(`Done. Inserted: ${inserted}, Skipped: ${skipped}`);
  process.exit(0);
}

main().catch(console.error);
