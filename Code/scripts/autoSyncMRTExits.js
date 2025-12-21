// scripts/autoSyncMRTExits.js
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

const DATASET_ID = 'd_b39d3a0871985372d7e1637193335da5';
const POLL_URL = `https://api-open.data.gov.sg/v1/public/api/datasets/${DATASET_ID}/poll-download`;

console.log('🚇 MRT Exits Sync Script Started...\n');

async function autoSyncMRTExits() {
  const connection = await pool.getConnection();
  try {
    console.log('Starting MRT exits sync...');
    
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
    
    console.log(`Found ${geojsonData.features.length} MRT exit features`);
    
    // Step 3: Clear existing data and reset auto-increment
    await connection.query('TRUNCATE TABLE mrt_exits');
    console.log('Cleared existing MRT exits and reset ID counter');
    
    let inserted = 0;
    let skipped = 0;
    
    // Step 4: Process each feature
    for (let i = 0; i < geojsonData.features.length; i++) {
      const feature = geojsonData.features[i];
      const properties = feature.properties || {};
      const geometry = feature.geometry;
      
      // Extract coordinates from GeoJSON (longitude, latitude format)
      if (!geometry || geometry.type !== 'Point' || !geometry.coordinates) {
        console.log(`[${i + 1}/${geojsonData.features.length}] ✗ Skipping: Invalid geometry`);
        skipped++;
        continue;
      }
      
      const longitude = geometry.coordinates[0];
      const latitude = geometry.coordinates[1];
      
      // Parse HTML description to extract station name and exit code
      let stationName = 'Unknown Station';
      let exitCode = '';
      
      const description = properties.Description || '';
      
      // Extract STATION_NA using regex
      const stationMatch = description.match(/<th>STATION_NA<\/th>\s*<td>([^<]+)<\/td>/i);
      if (stationMatch) {
        stationName = stationMatch[1].trim();
      }
      
      // Extract EXIT_CODE using regex
      const exitMatch = description.match(/<th>EXIT_CODE<\/th>\s*<td>([^<]+)<\/td>/i);
      if (exitMatch) {
        exitCode = exitMatch[1].trim();
      }
      
      // Extract just the exit letter (e.g., "Exit B" -> "B")
      const exitLetterMatch = exitCode.match(/Exit\s+([A-Z0-9]+)/i);
      const exitLetter = exitLetterMatch ? exitLetterMatch[1] : '';
      
      // Generate TRULY unique exit code by combining station name and exit letter/code
      const uniqueExitCode = `${stationName.replace(/\s+/g, '_').toUpperCase()}_EXIT_${exitLetter || i}`;
      
      console.log(`[${i + 1}/${geojsonData.features.length}] Processing: ${stationName} ${exitCode}`);
      console.log(`  Unique Code: ${uniqueExitCode}`);
      console.log(`  Exit Letter: ${exitLetter}`);
      console.log(`  Coordinates: ${latitude}, ${longitude}`);
      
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
          `INSERT INTO mrt_exits (exit_code, station_name, exit_letter, latitude, longitude) 
           VALUES (?, ?, ?, ?, ?) 
           ON DUPLICATE KEY UPDATE 
           station_name=VALUES(station_name), 
           exit_letter=VALUES(exit_letter), 
           latitude=VALUES(latitude), 
           longitude=VALUES(longitude)`,
          [uniqueExitCode, stationName, exitLetter, latitude, longitude]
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
    console.error('❌ Error auto-syncing MRT exits:', error.message);
    console.error(error);
  } finally {
    connection.release();
    pool.end();
  }
}

// Run the sync when script is executed directly
if (require.main === module) {
  autoSyncMRTExits();
}

module.exports = autoSyncMRTExits;
