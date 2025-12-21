// scripts/startupSync.js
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

const DATASET_ID = 'd_68a42f09f350881996d83f9cd73ab02f';
const DATA_URL = `https://data.gov.sg/api/action/datastore_search?resource_id=${DATASET_ID}&limit=1000`;

async function startupSync() {
  const connection = await pool.getConnection();
  try {
    await connection.query('DELETE FROM hawker_centres');
    const resp = await axios.get(DATA_URL);
    const records = resp.data.result.records;
    let inserted = 0;
    for (const rec of records) {
      const name = rec.name_of_centre || rec.name || '';
      const address = rec.location_of_centre || rec.address || '';
      if (!name || !address) continue;
      await connection.query(
        'INSERT INTO hawker_centres (name, address, latitude, longitude) VALUES (?, ?, ?, ?) ON DUPLICATE KEY UPDATE name=VALUES(name), address=VALUES(address), latitude=VALUES(latitude), longitude=VALUES(longitude)',
        [name, address, rec.latitude_hc || 0, rec.longitude_hc || 0]
      );
      inserted++;
    }
    console.log(`Startup sync: ${inserted} hawker centres.`);
  } catch (error) {
    console.error('Error during startup sync:', error);
  } finally {
    connection.release();
    pool.end();
  }
}

startupSync();
