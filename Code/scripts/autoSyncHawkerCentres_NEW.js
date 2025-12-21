// scripts/autoSyncHawkerCentres.js
const axios = require('axios');
const mysql = require('mysql2/promise');

const pool = mysql.createPool({
  host: 'localhost',
  user: 'root',
  password: '',
  database: 'homecast',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

const DATASET_ID = 'd_4a086da0a5553be1d89383cd90d07ecd';
const POLL_URL = `https://api-open.data.gov.sg/v1/public/api/datasets/${DATASET_ID}/poll-download`;

console.log('🍜 Hawker Centres Sync Script Started...\n');

async function autoSyncHawkerCentres() {
  const connection = await pool.getConnection();
  try {
    console.log('Starting hawker centres sync...');
    
    // Step 1: Poll for download URL
    console.log('Fetching poll-download URL...');
    const pollResponse = await axios.get(POLL_URL);
    
    if (pollResponse.data.code !== 0) {
      throw new Error(pollResponse.data.errMsg || 'Failed to get poll-download URL');
    }
    
    const fetchUrl = pollResponse.data.data.url;
    console.log(`Download URL obtained: ${fetchUrl.substring(0, 50)}...`);
    
    // Step 2: Fetch the actual GeoJSON data
    console.log('Fetching GeoJSON data...');
    const dataResponse = await axios.get(fetchUrl);
    const geojsonData = dataResponse.data;
    
    if (!geojsonData.features || !Array.isArray(geojsonData.features)) {
      throw new Error('Invalid GeoJSON format: no features array found');
    }
    
    console.log(`Found ${geojsonData.features.length} hawker centre features`);
    
    // Step 3: Clear existing data and reset auto-increment
    await connection.query('TRUNCATE TABLE hawker_centres');
    console.log('Cleared existing hawker centres and reset ID counter');
    
    let inserted = 0;
    let skipped = 0;
    
    // Step 4: Process each feature
    for (let i = 0; i < geojsonData.features.length; i++) {
      const feature = geojsonData.features[i];
      const properties = feature.properties || {};
      const geometry = feature.geometry;
      
      // Extract coordinates from GeoJSON
      if (!geometry || !geometry.coordinates) {
        console.log(`[${i + 1}/${geojsonData.features.length}] ✗ Skipping: Invalid geometry`);
        skipped++;
        continue;
      }
      
      // Handle different geometry types (Point, Polygon, MultiPolygon)
      let latitude = null;
      let longitude = null;
      
      if (geometry.type === 'Point') {
        longitude = geometry.coordinates[0];
        latitude = geometry.coordinates[1];
      } else if (geometry.type === 'Polygon') {
        // Use first coordinate of the polygon
        longitude = geometry.coordinates[0][0][0];
        latitude = geometry.coordinates[0][0][1];
      } else if (geometry.type === 'MultiPolygon') {
        // Use first coordinate of the first polygon
        longitude = geometry.coordinates[0][0][0][0];
        latitude = geometry.coordinates[0][0][0][1];
      } else {
        console.log(`[${i + 1}/${geojsonData.features.length}] ✗ Skipping: Unsupported geometry type ${geometry.type}`);
        skipped++;
        continue;
      }
      
      // Extract hawker centre details from properties
      const name = properties.NAME || properties.name || properties.Name;
      const address = properties.ADDRESS_MYENV || properties.ADDRESSMYENV || properties.ADDRESS || properties.address || '';
      const description = properties.DESCRIPTION || properties.description || '';
      
      if (!name || name === '') {
        console.log(`[${i + 1}/${geojsonData.features.length}] ✗ Skipping: Could not extract hawker centre name`);
        skipped++;
        continue;
      }
      
      console.log(`[${i + 1}/${geojsonData.features.length}] Processing: ${name}`);
      console.log(`  Coordinates: ${latitude}, ${longitude}`);
      console.log(`  Address: ${address || 'N/A'}`);
      
      // Validate coordinates
      if (typeof latitude !== 'number' || typeof longitude !== 'number' || 
          isNaN(latitude) || isNaN(longitude) || 
          latitude === 0 || longitude === 0) {
        console.log(`  ✗ Skipping: Invalid coordinates`);
        skipped++;
        continue;
      }
      
      // Validate Singapore coordinates range
      if (latitude < 1.1 || latitude > 1.5 || longitude < 103.6 || longitude > 104.1) {
        console.log(`  ✗ Skipping: Coordinates outside Singapore range`);
        skipped++;
        continue;
      }
      
      try {
        await connection.query(
          `INSERT INTO hawker_centres (name, latitude, longitude, address_myenv, description) 
           VALUES (?, ?, ?, ?, ?) 
           ON DUPLICATE KEY UPDATE 
           latitude=VALUES(latitude), 
           longitude=VALUES(longitude),
           address_myenv=VALUES(address_myenv),
           description=VALUES(description)`,
          [name, latitude, longitude, address, description]
        );
        inserted++;
        console.log(`  ✓ Inserted into DB`);
      } catch (err) {
        console.error(`  ✗ Database error: ${err.message}`);
        skipped++;
      }
    }
    
    console.log(`\n✅ Sync complete!`);
    console.log(`   Inserted: ${inserted}`);
    console.log(`   Skipped: ${skipped}`);
    console.log(`   Total features: ${geojsonData.features.length}`);
  } catch (error) {
    console.error('❌ Error auto-syncing hawker centres:', error.message);
    console.error(error);
  } finally {
    connection.release();
    pool.end();
  }
}

// Run the sync when script is executed directly
if (require.main === module) {
  autoSyncHawkerCentres();
}

module.exports = autoSyncHawkerCentres;
