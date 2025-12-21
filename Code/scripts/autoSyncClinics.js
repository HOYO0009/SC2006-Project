// scripts/autoSyncClinics.js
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

const DATASET_ID = 'd_548c33ea2d99e29ec63a7cc9edcccedc';
const POLL_URL = `https://api-open.data.gov.sg/v1/public/api/datasets/${DATASET_ID}/poll-download`;

console.log('🏥 Clinics Sync Script Started...\n');

async function autoSyncClinics() {
  const connection = await pool.getConnection();
  try {
    console.log('Starting clinics sync...');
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
    console.log(`Found ${geojsonData.features.length} clinic features`);
    // Step 3: Clear existing data and reset auto-increment
    await connection.query('TRUNCATE TABLE clinics');
    console.log('Cleared existing clinics and reset ID counter');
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
      // Extract clinic name
      let clinicName = properties.NAME || properties.name || properties.CLINIC_NAME;
      if (!clinicName || clinicName === '' || clinicName.startsWith('kml_')) {
        // Try to extract from Description HTML (look for HCI_NAME)
        const descHtml = properties.Description || properties.DESCRIPTION || '';
        const nameMatch = descHtml.match(/<th>HCI_NAME<\/th>\s*<td>([^<]+)<\/td>/i);
        if (nameMatch) {
          clinicName = nameMatch[1].trim();
        }
      }
      if (!clinicName || clinicName === '' || clinicName.startsWith('kml_')) {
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
          `INSERT INTO clinics (clinic_name, latitude, longitude) 
           VALUES (?, ?, ?) 
           ON DUPLICATE KEY UPDATE 
           latitude=VALUES(latitude), 
           longitude=VALUES(longitude)`,
          [clinicName, latitude, longitude]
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
    console.error('❌ Error auto-syncing clinics:', error.message);
    console.error(error);
  } finally {
    connection.release();
    pool.end();
  }
}

if (require.main === module) {
  autoSyncClinics();
}

module.exports = autoSyncClinics;
