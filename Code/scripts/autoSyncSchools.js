
const mysql = require('mysql2/promise');
const fs = require('fs');

async function geocode(address) {
  const nominatimUrl = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(address + ', Singapore')}&format=json&limit=1&countrycodes=sg`;
  const res = await fetch(nominatimUrl, {
    headers: { 'User-Agent': 'HomeCast/1.0' }
  });
  const data = await res.json();
  if (data && data.length > 0) {
    return { lat: data[0].lat, lon: data[0].lon };
  }
  return null;
}


async function fetchAllRecords(datasetId) {
  let allRecords = [];
  let limit = 100;
  let offset = 0;
  let total = null;
  while (true) {
    const url = `https://data.gov.sg/api/action/datastore_search?resource_id=${datasetId}&limit=${limit}&offset=${offset}`;
    const response = await fetch(url);
    if (!response.ok) throw new Error('Failed to fetch school data');
    const data = await response.json();
    if (total === null) total = data.result.total;
    const records = data.result.records;
    allRecords = allRecords.concat(records);
    if (allRecords.length >= total) break;
    offset += limit;
  }
  return allRecords;
}

async function main() {
  const datasetId = "d_688b934f82c1059ed0a6993d2a829089";
  const records = await fetchAllRecords(datasetId);
  const results = [];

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
  
  // Clear table and reset auto-increment to start from ID 1
  await connection.query('DELETE FROM schools');
  await connection.query('ALTER TABLE schools AUTO_INCREMENT = 1');

  let inserted = 0;
  let skipped = 0;
  const total = records.length;
  let current = 0;
  for (const school of records) {
    current++;
    const name = school.school_name;
    const address = (school.address || '').trim();
    const postal = (school.postal_code || '').trim();
    const fullAddress = `${address} ${postal}`;
    const coords = await geocode(fullAddress);
    const latitude = coords ? coords.lat : null;
    const longitude = coords ? coords.lon : null;
    results.push({
      name,
      address,
      postal,
      latitude,
      longitude
    });
    if (latitude && longitude) {
      await connection.query(
        'INSERT INTO schools (school_name, address, postal_code, latitude, longitude) VALUES (?, ?, ?, ?, ?)',
        [name, address, postal, latitude, longitude]
      );
      inserted++;
    } else {
      skipped++;
    }
    console.log(`[${current} / ${total}] ${name} (${fullAddress})`);
  }

  connection.release();
  // Save to file for inspection
  fs.writeFileSync('schools_geocoded.json', JSON.stringify(results, null, 2));
  console.log(`Done. Geocoded data saved to schools_geocoded.json and inserted into DB.`);
  console.log(`Inserted: ${inserted}, Skipped (no coordinates): ${skipped}`);
}

main().catch(console.error);
