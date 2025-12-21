// scripts/autoSyncGyms.js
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

const DATASET_ID = 'd_b3ae090692ecf632116c9885cfbd3424';
const POLL_URL = `https://api-open.data.gov.sg/v1/public/api/datasets/${DATASET_ID}/poll-download`;

console.log('💪 Gyms Sync Script Started...\n');

async function autoSyncGyms() {
  const connection = await pool.getConnection();
  try {
    console.log('Starting gyms sync...');
    // Step 1: Poll for download URL
    const pollResponse = await axios.get(POLL_URL);
    if (pollResponse.data.code !== 0) {
      throw new Error(pollResponse.data.errMsg || 'Failed to get poll-download URL');
    }
    const fetchUrl = pollResponse.data.data.url;
    // Step 2: Fetch the actual GeoJSON data
    const dataResponse = await axios.get(fetchUrl);
    const geojsonData = dataResponse.data;
    if (!geojsonData.features || !Array.isArray(geojsonData.features)) {
      throw new Error('Invalid GeoJSON format: no features array found');
    }
    console.log(`Found ${geojsonData.features.length} gym features`);
    // Step 3: Clear existing data and reset auto-increment
    await connection.query('TRUNCATE TABLE gyms');
    console.log('Cleared existing gyms and reset ID counter');
    let inserted = 0;
    let skipped = 0;
    // Step 4: Process each feature
    for (let i = 0; i < geojsonData.features.length; i++) {
      const feature = geojsonData.features[i];
      const properties = feature.properties || {};
      const geometry = feature.geometry;

      // Debug: Print first and last feature
      if (i === 0 || i === geojsonData.features.length - 1) {
        console.log(`\n=== Feature #${i + 1} Debug ===`);
        console.log('Properties:', JSON.stringify(properties, null, 2));
        console.log('Geometry:', JSON.stringify(geometry, null, 2));
        console.log('===========================\n');
      }

      // Extract coordinates from GeoJSON
      if (!geometry || !geometry.coordinates) {
        skipped++;
        continue;
      }
      let latitude = null;
      let longitude = null;
      if (geometry.type === 'Point') {
        longitude = geometry.coordinates[0];
        latitude = geometry.coordinates[1];
      } else if (geometry.type === 'Polygon') {
        longitude = geometry.coordinates[0][0][0];
        latitude = geometry.coordinates[0][0][1];
      } else if (geometry.type === 'MultiPolygon') {
        longitude = geometry.coordinates[0][0][0][0];
        latitude = geometry.coordinates[0][0][0][1];
      } else {
        skipped++;
        continue;
      }
      // Extract gym name
      let gymName = properties.NAME || properties.name || properties.GYM_NAME;
      if (!gymName || gymName === '' || gymName.startsWith('kml_')) {
        // Try to extract from Description HTML
        const descHtml = properties.Description || properties.DESCRIPTION || '';
        const nameMatch = descHtml.match(/<th>NAME<\/th>\s*<td>([^<]+)<\/td>/i);
        if (nameMatch) {
          gymName = nameMatch[1].trim();
        }
      }
      if (!gymName || gymName === '' || gymName.startsWith('kml_')) {
        skipped++;
        continue;
      }
      // Validate coordinates
      if (typeof latitude !== 'number' || typeof longitude !== 'number' || 
          isNaN(latitude) || isNaN(longitude) || 
          latitude === 0 || longitude === 0) {
        skipped++;
        continue;
      }
      // Validate Singapore coordinates range
      if (latitude < 1.1 || latitude > 1.5 || longitude < 103.6 || longitude > 104.1) {
        skipped++;
        continue;
      }
      try {
        await connection.query(
          `INSERT INTO gyms (gym_name, latitude, longitude) 
           VALUES (?, ?, ?) 
           ON DUPLICATE KEY UPDATE 
           latitude=VALUES(latitude), 
           longitude=VALUES(longitude)`,
          [gymName, latitude, longitude]
        );
        inserted++;
      } catch (err) {
        skipped++;
      }
    }
    console.log(`\n✅ Sync complete!`);
    console.log(`   Inserted: ${inserted}`);
    console.log(`   Skipped: ${skipped}`);
    console.log(`   Total features: ${geojsonData.features.length}`);
  } catch (error) {
    console.error('❌ Error auto-syncing gyms:', error.message);
    console.error(error);
  } finally {
    connection.release();
    pool.end();
  }
}

if (require.main === module) {
  autoSyncGyms();
}

module.exports = autoSyncGyms;
