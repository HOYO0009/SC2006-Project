const express = require('express');
const axios = require('axios');
const router = express.Router();
const pool = require('../db');
// GET /api/amenities/geocode?address=...
router.get('/geocode', async (req, res) => {
  const { address } = req.query;
  if (!address) return res.status(400).json({ error: 'Missing address' });
  try {
    const geoRes = await axios.get('https://www.onemap.gov.sg/api/common/elastic/search', {
      params: {
        searchVal: address,
        returnGeom: 'Y',
        getAddrDetails: 'Y'
      },
      timeout: 10000
    });
    const geoData = geoRes.data;
    if (!geoData.results || !geoData.results[0]) throw new Error('No geocode result');
    const lat = parseFloat(geoData.results[0].LATITUDE);
    const lng = parseFloat(geoData.results[0].LONGITUDE);
    res.json({ lat, lng });
  } catch (e) {
    res.status(500).json({ error: 'Failed to geocode address', details: e.message });
  }
});

// POST /api/amenities/hawker-centres/import
// DEPRECATED: Now using GeoJSON sync script (autoSyncHawkerCentres.js)
// This route is kept for backward compatibility but does nothing
router.post('/hawker-centres/import', async (req, res) => {
  res.json({ 
    success: true, 
    message: 'Hawker centres import is now handled by autoSyncHawkerCentres.js script',
    note: 'Please run: node scripts/autoSyncHawkerCentres.js'
  });
});

// GET /api/amenities/hawker-centres?lat=...&lng=...
router.get('/hawker-centres', async (req, res) => {
  const { lat, lng } = req.query;
  if (!lat || !lng) return res.status(400).json({ error: 'Missing lat/lng' });
  try {
    // Query DB for all hawker centres
    const [rows] = await pool.query('SELECT name, address_myenv as address, latitude, longitude FROM hawker_centres');
    // Calculate straight-line distance
    function haversine(lat1, lng1, lat2, lng2) {
      const toRad = v => v * Math.PI / 180;
      const R = 6371;
      const dLat = toRad(lat2 - lat1);
      const dLng = toRad(lng2 - lng1);
      const a = Math.sin(dLat/2)*Math.sin(dLat/2) + Math.cos(toRad(lat1))*Math.cos(toRad(lat2))*Math.sin(dLng/2)*Math.sin(dLng/2);
      const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
      return R * c * 1000;
    }
    const hawkersWithDistance = rows
      .map(h => {
        if (isNaN(h.latitude) || isNaN(h.longitude)) return null;
        const distance = haversine(parseFloat(lat), parseFloat(lng), h.latitude, h.longitude);
        return {
          name: h.name,
          address: h.address,
          lat: h.latitude,
          lng: h.longitude,
          distance
        };
      })
      .filter(Boolean);
    // Step 3: Sort and always return top 3
    const top3 = hawkersWithDistance
      .sort((a, b) => a.distance - b.distance)
      .slice(0, 3);
    res.json({ hawkerCentres: top3 });
  } catch (e) {
    res.status(500).json({ error: 'Failed to query hawker centres from DB', details: e.message });
  }
});

module.exports = router;
