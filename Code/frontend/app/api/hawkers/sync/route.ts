import { NextResponse } from 'next/server';
import axios from 'axios';
import mysql from 'mysql2/promise';

const pool = mysql.createPool({
  host: process.env.MYSQL_HOST || 'localhost',
  user: process.env.MYSQL_USER || 'root',
  password: process.env.MYSQL_PASSWORD || '',
  database: process.env.MYSQL_DATABASE || 'homecast',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

const DATASET_ID = 'd_68a42f09f350881996d83f9cd73ab02f';
const DATA_URL = `https://data.gov.sg/api/action/datastore_search?resource_id=${DATASET_ID}&limit=200`;

async function geocode(address: string) {
  try {
    const formatted = address.includes('Singapore') ? address : `${address} Singapore`;
    const resp = await axios.get('https://nominatim.openstreetmap.org/search', {
      params: { q: formatted, format: 'json', limit: 1 },
      headers: { 'User-Agent': 'HomeCast/1.0' }
    });
    if (resp.data && resp.data.length > 0) {
      return {
        lat: parseFloat(resp.data[0].lat),
        lon: parseFloat(resp.data[0].lon)
      };
    }
    return null;
  } catch {
    return null;
  }
}

export async function POST() {
  const connection = await pool.getConnection();
  try {
    const resp = await axios.get(DATA_URL);
    const records = resp.data.result.records;
    let inserted = 0;
    for (const rec of records) {
      const name = rec.name_of_centre || rec.name || '';
      const address = rec.location_of_centre || rec.address || '';
      if (!name || !address) continue;
      const coords = await geocode(address);
      if (!coords) continue;
      await connection.query(
        'INSERT INTO hawker_centres (name, address, latitude, longitude) VALUES (?, ?, ?, ?) ON DUPLICATE KEY UPDATE name=VALUES(name), address=VALUES(address), latitude=VALUES(latitude), longitude=VALUES(longitude)',
        [name, address, coords.lat, coords.lon]
      );
      inserted++;
      // Nominatim rate limit
      await new Promise(r => setTimeout(r, 1100));
    }
    return NextResponse.json({ success: true, inserted });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : 'Unknown error' }, { status: 500 });
  } finally {
    connection.release();
  }
}
