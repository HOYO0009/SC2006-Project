const express = require('express')
const axios = require('axios')
const pool = require('../db')
const { verifyAgentToken } = require('../middleware/auth')
const router = express.Router()

// GET /api/properties
router.get('/properties', async (req, res) => {
  const limit = Math.max(1, Math.min(Number(req.query.limit) || 100, 100000))
  const offset = Math.max(0, Number(req.query.offset) || 0)
  
  // Search parameters
  const searchMrt = req.query.mrt || null
  const searchTown = req.query.town || null
  
  // Filter parameters
  const minSize = req.query.minSize ? Number(req.query.minSize) : null
  const maxSize = req.query.maxSize ? Number(req.query.maxSize) : null
  const propertyTypes = req.query.propertyTypes ? req.query.propertyTypes.split(',') : []
  const minPrice = req.query.minPrice ? Number(req.query.minPrice) : null
  const maxPrice = req.query.maxPrice ? Number(req.query.maxPrice) : null
  const bedrooms = req.query.bedrooms ? req.query.bedrooms.split(',') : []
  
  // Sort parameters
  const sortBy = req.query.sortBy || 'id' // 'id', 'alphabetical', 'price'
  const sortOrder = req.query.sortOrder || 'asc' // 'asc' or 'desc'
  
  console.log('📊 Received search and filters:', {
    searchMrt, searchTown, minSize, maxSize, propertyTypes, minPrice, maxPrice, bedrooms, sortBy, sortOrder
  })
  
  try {
    const connection = await pool.getConnection()
    
    // Build WHERE clauses for filters and search
    let whereClauses = []
    let params = []
    
    // Town search - exact match (case-insensitive)
    if (searchTown) {
      whereClauses.push('UPPER(town) = UPPER(?)')
      params.push(searchTown)
      console.log('🔍 Searching for town:', searchTown)
    }
    
    // MRT search - find properties near MRT station using coordinates
    if (searchMrt) {
      console.log('🚇 Searching for MRT station:', searchMrt)
      
      // First, get the MRT station coordinates
      const [mrtRows] = await connection.query(
        'SELECT latitude, longitude FROM mrt_exits WHERE station_name = ? LIMIT 1',
        [searchMrt]
      )
      
      if (mrtRows.length > 0) {
        const mrtLat = parseFloat(mrtRows[0].latitude)
        const mrtLon = parseFloat(mrtRows[0].longitude)
        console.log(`📍 MRT coordinates: ${mrtLat}, ${mrtLon}`)
        
        // Find properties within 2km using Haversine formula
        // Formula: 6371 * 2 * ASIN(SQRT(POW(SIN((lat2-lat1)/2),2) + COS(lat1)*COS(lat2)*POW(SIN((lon2-lon1)/2),2)))
        const radiusKm = 2
        
        whereClauses.push(`(
          6371 * 2 * ASIN(SQRT(
            POW(SIN((RADIANS(latitude) - RADIANS(?)) / 2), 2) +
            COS(RADIANS(?)) * COS(RADIANS(latitude)) *
            POW(SIN((RADIANS(longitude) - RADIANS(?)) / 2), 2)
          )) <= ?
        )`)
        params.push(mrtLat, mrtLat, mrtLon, radiusKm)
        
        console.log(`�️ Searching within radius around MRT station`)
      } else {
        console.log('⚠️ MRT station not found in database')
        // If MRT not found, return no results by adding impossible condition
        whereClauses.push('1 = 0')
      }
    }
    
    // Size filter
    if (minSize !== null) {
      whereClauses.push('floor_area_sqm >= ?')
      params.push(minSize)
    }
    if (maxSize !== null && maxSize < 300) {
      whereClauses.push('floor_area_sqm <= ?')
      params.push(maxSize)
    }
    
    // Property type filter - use property_type column if available
    if (propertyTypes.length > 0) {
      const typeConditions = []
      propertyTypes.forEach(type => {
        // Use parameterized query to prevent SQL injection
        typeConditions.push('property_type = ?')
        params.push(type)
      })
      if (typeConditions.length > 0) {
        whereClauses.push(`(${typeConditions.join(' OR ')})`)
      }
    }
    
    // Price filter
    if (minPrice !== null) {
      whereClauses.push('resale_price >= ?')
      params.push(minPrice)
    }
    if (maxPrice !== null && maxPrice < 3000000) {
      whereClauses.push('resale_price <= ?')
      params.push(maxPrice)
    }
    
    // Bedrooms filter - extract number from flat_type
    if (bedrooms.length > 0) {
      const bedroomConditions = []
      bedrooms.forEach(bedroom => {
        if (bedroom === '5+') {
          bedroomConditions.push("CAST(SUBSTRING_INDEX(flat_type, ' ', 1) AS UNSIGNED) >= 5")
        } else {
          // Use parameterized query to prevent SQL injection
          bedroomConditions.push('flat_type LIKE ?')
          params.push(`${bedroom} %`)
        }
      })
      if (bedroomConditions.length > 0) {
        whereClauses.push(`(${bedroomConditions.join(' OR ')})`)
      }
    }
    
    const whereSQL = whereClauses.length > 0 ? 'WHERE ' + whereClauses.join(' AND ') : ''
    
    console.log('🔍 SQL WHERE clause:', whereSQL)
    console.log('🔍 SQL params:', params)
    
    // Get total count
    const [countResult] = await connection.query(`SELECT COUNT(*) as total FROM properties ${whereSQL}`, params)
    const total = countResult[0].total
    
    console.log(`📊 Total matching properties: ${total}`)
    
    // Build ORDER BY clause based on sortBy parameter
    let orderByClause = 'ORDER BY id'
    if (sortBy === 'alphabetical') {
      orderByClause = `ORDER BY street_name ${sortOrder.toUpperCase()}, block ${sortOrder.toUpperCase()}`
    } else if (sortBy === 'price') {
      orderByClause = `ORDER BY resale_price ${sortOrder.toUpperCase()}`
    } else {
      orderByClause = `ORDER BY id ${sortOrder.toUpperCase()}`
    }
    
    console.log('📊 Sort order:', orderByClause)
    
    // Get paginated results
    const [rows] = await connection.query(
      `SELECT * FROM properties ${whereSQL} ${orderByClause} LIMIT ? OFFSET ?`,
      [...params, limit, offset]
    )
    
    connection.release()
    
    // Map to match frontend expectations
    const mapped = rows.map(r => ({
      ...r,
      price: r.resale_price || r.price || "-",
    }))
    
    console.log(`✅ Returning ${mapped.length} properties (total: ${total})`)
    if (mapped.length > 0) {
      console.log(`📍 Sample towns from results: ${mapped.slice(0, 5).map(p => p.town).join(', ')}`)
    }
    
    res.json({ properties: mapped, total })
  } catch (err) {
    console.error('Error fetching properties:', err)
    res.status(500).json({ error: 'Failed to fetch properties', details: err.message })
  }
})

// GET /api/properties/agent/:agentId - Get all properties for a specific agent
router.get('/properties/agent/:agentId', async (req, res) => {
  const agentId = req.params.agentId
  console.log(`🏠 Fetching properties for agent ID: ${agentId}`)
  
  try {
    const connection = await pool.getConnection()
    
    const [rows] = await connection.query(
      `SELECT p.*, a.name as agent_name, a.email as agent_email 
       FROM properties p 
       LEFT JOIN agents a ON p.agent_id = a.id 
       WHERE p.agent_id = ?
       ORDER BY p.created_at DESC`,
      [agentId]
    )
    
    connection.release()
    
    // Map to match frontend expectations
    const mapped = rows.map(r => ({
      ...r,
      price: r.resale_price || r.price || "-",
    }))
    
    console.log(`✅ Found ${mapped.length} properties for agent ${agentId}`)
    res.json(mapped)
  } catch (err) {
    console.error('Error fetching agent properties:', err)
    res.status(500).json({ error: 'Failed to fetch agent properties', details: err.message })
  }
})

// GET /api/properties/map - Get all properties with coordinates for clustering
// MUST be defined BEFORE /properties/:id to avoid route conflict
router.get('/properties/map', async (req, res) => {
  console.log('🗺️ Fetching all properties for map clustering')
  
  try {
    const connection = await pool.getConnection()
    
    // Get all properties with valid coordinates (up to 10,000)
    const [rows] = await connection.query(
      `SELECT id, block, street_name, town, flat_type, floor_area_sqm, storey_range, 
              resale_price, remaining_lease, 
              CAST(latitude AS DECIMAL(10,8)) as latitude, 
              CAST(longitude AS DECIMAL(11,8)) as longitude
       FROM properties 
       WHERE latitude IS NOT NULL 
       AND longitude IS NOT NULL
       LIMIT 10000`
    )
    
    connection.release()
    
    console.log(`✅ Fetched ${rows.length} properties for clustering`)
    res.json(rows)
  } catch (err) {
    console.error('Error fetching map properties:', err)
    res.status(500).json({ error: 'Failed to fetch map properties', details: err.message })
  }
})

// GET /api/properties/:id - Get single property by ID
router.get('/properties/:id', async (req, res) => {
  const propertyId = req.params.id
  
  try {
    const connection = await pool.getConnection()
    
    const [rows] = await connection.query(
      `SELECT p.*, a.name as agent_name, a.email as agent_email 
       FROM properties p 
       LEFT JOIN agents a ON p.agent_id = a.id 
       WHERE p.id = ?`,
      [propertyId]
    )
    
    connection.release()
    
    if (rows.length === 0) {
      return res.status(404).json({ error: 'Property not found' })
    }
    
    const property = rows[0]
    // Map to match frontend expectations
    const mapped = {
      ...property,
      price: property.resale_price || property.price || "-",
      agent: {
        id: property.agent_id,
        name: property.agent_name || 'Agent',
        email: property.agent_email || 'agent@homecast.com'
      }
    }
    
    res.json(mapped)
  } catch (err) {
    console.error('Error fetching property:', err)
    res.status(500).json({ error: 'Failed to fetch property', details: err.message })
  }
})

// POST /api/properties - Create a new property listing
router.post('/properties', async (req, res) => {
  console.log('📝 Creating new property listing')
  
  try {
    const {
      agent_id,
      property_type,
      month,
      town,
      flat_type,
      block,
      street_name,
      storey_range,
      floor_area_sqm,
      flat_model,
      lease_commence_date,
      remaining_lease,
      resale_price,
      latitude,
      longitude
    } = req.body

    // Validate required fields (flat_type is optional for Condo/Landed, will be NIL)
    if (!agent_id || !town || !block || !street_name || !resale_price) {
      return res.status(400).json({ 
        error: 'Missing required fields',
        required: ['agent_id', 'town', 'block', 'street_name', 'resale_price']
      })
    }

    const connection = await pool.getConnection()
    
    const [result] = await connection.query(
      `INSERT INTO properties (
        agent_id, property_type, month, town, flat_type, block, street_name, 
        storey_range, floor_area_sqm, flat_model, lease_commence_date, 
        remaining_lease, resale_price, latitude, longitude
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        agent_id,
        property_type,
        month || new Date().toISOString().slice(0, 7), // Default to current month
        town,
        flat_type,
        block,
        street_name,
        storey_range,
        floor_area_sqm,
        flat_model,
        lease_commence_date,
        remaining_lease,
        resale_price,
        latitude,
        longitude
      ]
    )
    
    connection.release()
    
    console.log(`✅ Created property with ID: ${result.insertId}`)
    res.status(201).json({ 
      success: true,
      propertyId: result.insertId,
      message: 'Property created successfully'
    })
  } catch (err) {
    console.error('Error creating property:', err)
    res.status(500).json({ error: 'Failed to create property', details: err.message })
  }
})

// PUT /api/properties/:id - Update a property listing (protected)
router.put('/properties/:id', verifyAgentToken, async (req, res) => {
  const propertyId = req.params.id
  const agentId = req.agent.agentId // Get from verified JWT token
  console.log(`📝 Updating property ID: ${propertyId}`)

  try {
    const {
      property_type,
      month,
      town,
      flat_type,
      block,
      street_name,
      storey_range,
      floor_area_sqm,
      flat_model,
      lease_commence_date,
      remaining_lease,
      resale_price,
      latitude,
      longitude
    } = req.body

    const connection = await pool.getConnection()

    // First verify the property belongs to the agent
    const [existing] = await connection.query(
      'SELECT agent_id FROM properties WHERE id = ?',
      [propertyId]
    )

    if (existing.length === 0) {
      connection.release()
      return res.status(404).json({ error: 'Property not found' })
    }

    if (existing[0].agent_id !== agentId) {
      connection.release()
      return res.status(403).json({ error: 'Unauthorized to edit this property' })
    }
    
    const [result] = await connection.query(
      `UPDATE properties SET
        property_type = ?,
        month = ?,
        town = ?,
        flat_type = ?,
        block = ?,
        street_name = ?,
        storey_range = ?,
        floor_area_sqm = ?,
        flat_model = ?,
        lease_commence_date = ?,
        remaining_lease = ?,
        resale_price = ?,
        latitude = ?,
        longitude = ?
      WHERE id = ?`,
      [
        property_type,
        month,
        town,
        flat_type,
        block,
        street_name,
        storey_range,
        floor_area_sqm,
        flat_model,
        lease_commence_date,
        remaining_lease,
        resale_price,
        latitude,
        longitude,
        propertyId
      ]
    )
    
    connection.release()
    
    console.log(`✅ Updated property ID: ${propertyId}`)
    res.json({ 
      success: true,
      message: 'Property updated successfully'
    })
  } catch (err) {
    console.error('Error updating property:', err)
    res.status(500).json({ error: 'Failed to update property', details: err.message })
  }
})

// DELETE /api/properties/:id - Delete a property listing (protected)
router.delete('/properties/:id', verifyAgentToken, async (req, res) => {
  const propertyId = req.params.id
  const agentId = req.agent.agentId // Get from verified JWT token
  console.log(`🗑️ Deleting property ID: ${propertyId} by agent: ${agentId}`)

  try {
    const connection = await pool.getConnection()

    // First verify the property belongs to the agent
    const [existing] = await connection.query(
      'SELECT agent_id FROM properties WHERE id = ?',
      [propertyId]
    )

    if (existing.length === 0) {
      connection.release()
      return res.status(404).json({ error: 'Property not found' })
    }

    if (existing[0].agent_id !== agentId) {
      connection.release()
      return res.status(403).json({ error: 'Unauthorized to delete this property' })
    }

    const [result] = await connection.query(
      'DELETE FROM properties WHERE id = ?',
      [propertyId]
    )

    connection.release()

    console.log(`✅ Deleted property ID: ${propertyId}`)
    res.json({
      success: true,
      message: 'Property deleted successfully'
    })
  } catch (err) {
    console.error('Error deleting property:', err)
    res.status(500).json({ error: 'Failed to delete property', details: err.message })
  }
})

module.exports = router
