const express = require('express')
const pool = require('../db')
const router = express.Router()

/**
 * Calculate property score based on survey preferences
 * Each factor has a sub-score between 0.0 and 1.0
 * Final score = (2.5 * price_score) + (2.5 * location_score) + (1.5 * type_score) + (1.5 * bedroom_score) + (2.0 * amenities_score)
 */
function calculatePropertyScore(priceScore, locationScore, typeScore, bedroomScore, amenitiesScore) {
  const finalScore = (2.5 * priceScore) + (2.5 * locationScore) + (1.5 * typeScore) + (1.5 * bedroomScore) + (2.0 * amenitiesScore)
  return parseFloat(finalScore.toFixed(2)) // Round to 2 decimal places
}

/**
 * Calculate price score: how well property price matches user budget
 * Returns 1.0 if within budget, decreases as it goes outside budget range
 */
function calculatePriceScore(propertyPrice, budgetMin, budgetMax) {
  if (propertyPrice >= budgetMin && propertyPrice <= budgetMax) {
    return 1.0
  }
  // Outside budget - calculate how far
  if (propertyPrice < budgetMin) {
    const diff = budgetMin - propertyPrice
    const range = budgetMax - budgetMin
    return Math.max(0, 1.0 - (diff / range))
  }
  // Above budget
  const diff = propertyPrice - budgetMax
  const range = budgetMax - budgetMin
  return Math.max(0, 1.0 - (diff / range))
}

/**
 * Calculate location score based on region preference
 * Maps Singapore towns to regions and checks if it matches user preference
 */
function calculateLocationScore(town, preferredRegion) {
  if (!preferredRegion || !town) return 0.5 // Default middle score if no preference
  
  const regionMapping = {
    north: ['YISHUN', 'SEMBAWANG', 'WOODLANDS', 'ADMIRALTY', 'MARSILING', 'CHOA CHU KANG', 'BUKIT PANJANG'],
    'north-east': ['SENGKANG', 'PUNGGOL', 'HOUGANG', 'ANG MO KIO', 'SERANGOON'],
    east: ['TAMPINES', 'PASIR RIS', 'BEDOK', 'SIMEI', 'TANAH MERAH', 'CHAI CHEE'],
    central: ['BISHAN', 'TOA PAYOH', 'KALLANG', 'GEYLANG', 'MARINE PARADE', 'BUKIT MERAH', 'QUEENSTOWN', 'CENTRAL'],
    west: ['JURONG WEST', 'JURONG EAST', 'CLEMENTI', 'BUKIT BATOK', 'CHOA CHU KANG', 'BOON LAY']
  }
  
  const townUpper = town.toUpperCase()
  const regions = regionMapping[preferredRegion.toLowerCase()] || []
  
  // Exact match
  if (regions.includes(townUpper)) return 1.0
  
  // Partial match - check if any region keyword is in town name
  for (const regionTown of regions) {
    if (townUpper.includes(regionTown) || regionTown.includes(townUpper)) {
      return 0.7
    }
  }
  
  return 0.3 // Not in preferred region
}

/**
 * Calculate property type score based on flat type preference
 */
function calculateTypeScore(flatType, selectedPropertyTypes) {
  if (!selectedPropertyTypes || selectedPropertyTypes.length === 0) return 0.5
  
  const flatTypeUpper = (flatType || '').toUpperCase()
  
  // Map flat types to categories
  if (selectedPropertyTypes.includes('hdb')) {
    if (flatTypeUpper.includes('ROOM') || flatTypeUpper.includes('HDB')) return 1.0
  }
  if (selectedPropertyTypes.includes('ec')) {
    if (flatTypeUpper.includes('EXECUTIVE') || flatTypeUpper.includes('EC')) return 1.0
  }
  if (selectedPropertyTypes.includes('condo')) {
    if (flatTypeUpper.includes('CONDO') || flatTypeUpper.includes('APARTMENT')) return 1.0
  }
  if (selectedPropertyTypes.includes('landed')) {
    if (flatTypeUpper.includes('TERRACE') || flatTypeUpper.includes('BUNGALOW') || flatTypeUpper.includes('LANDED')) return 1.0
  }
  
  return 0.2 // Doesn't match any selected type
}

/**
 * Calculate bedroom score based on flat type
 */
function calculateBedroomScore(flatType, selectedBedrooms) {
  if (!selectedBedrooms || selectedBedrooms.length === 0) return 0.5
  
  const flatTypeUpper = (flatType || '').toUpperCase()
  
  // Extract number of rooms from flat type
  const match = /(\d+)\s*ROOM/.exec(flatTypeUpper)
  if (!match) return 0.3
  
  const bedrooms = match[1]
  
  if (selectedBedrooms.includes(bedrooms)) return 1.0
  if (selectedBedrooms.includes('5+') && parseInt(bedrooms) >= 5) return 1.0
  
  // Close match (within 1 bedroom)
  for (const selected of selectedBedrooms) {
    if (selected === '5+') continue
    if (Math.abs(parseInt(bedrooms) - parseInt(selected)) === 1) return 0.6
  }
  
  return 0.2
}

/**
 * Calculate amenities score based on user ratings
 * Logic:
 * - If user rates all amenities as 0 (not important), return a neutral score of 0.5
 * - Otherwise, calculate weighted score based on user's importance ratings
 * - In production, this would query actual nearby amenities and calculate distances
 * - For now, we simulate availability with a baseline score adjusted by user preferences
 */
function calculateAmenitiesScore(amenityRatings) {
  if (!amenityRatings || Object.keys(amenityRatings).length === 0) return 0.5
  
  const ratings = Object.values(amenityRatings)
  const totalRating = ratings.reduce((sum, r) => sum + r, 0)
  
  // If user rates everything as 0 (doesn't care about amenities), give neutral score
  if (totalRating === 0) return 0.5
  
  // Calculate weighted score based on importance
  // Higher importance ratings = lower score (harder to satisfy)
  // Lower importance ratings = higher score (easier to satisfy)
  const avgRating = totalRating / ratings.length
  const normalizedAvg = avgRating / 10 // 0-1 scale

  // Score ranges from 0.7 (max importance) to 1.0 (no importance)
  // Formula: 1.0 - (normalizedAvg * 0.3)
  // - Low importance (avg = 0): 1.0 - 0 = 1.0
  // - Medium importance (avg = 5): 1.0 - 0.15 = 0.85
  // - High importance (avg = 10): 1.0 - 0.3 = 0.7
  const amenitiesScore = 1.0 - (normalizedAvg * 0.3)

  return Math.max(0.4, Math.min(1.0, amenitiesScore))
}

// POST /api/scoring/calculate - Calculate scores for all properties based on survey
router.post('/calculate', async (req, res) => {
  try {
    const { budget, region, propertyTypes, bedrooms, amenityRatings } = req.body

    console.log('📊 Received survey data:', {
      budget,
      region,
      propertyTypes,
      bedrooms,
      amenityRatings
    })

    // Input validation
    if (!budget || typeof budget !== 'object') {
      return res.status(400).json({ error: 'Budget object required' })
    }

    if (typeof budget.min !== 'number' || typeof budget.max !== 'number') {
      return res.status(400).json({ error: 'Budget min and max must be numbers' })
    }

    if (budget.min < 0 || budget.max < 0) {
      return res.status(400).json({ error: 'Budget values must be non-negative' })
    }

    if (budget.min > budget.max) {
      return res.status(400).json({ error: 'Budget min cannot be greater than max' })
    }

    if (region !== undefined && region !== null && typeof region !== 'string') {
      return res.status(400).json({ error: 'Region must be a string' })
    }

    if (propertyTypes !== undefined && !Array.isArray(propertyTypes)) {
      return res.status(400).json({ error: 'Property types must be an array' })
    }

    if (bedrooms !== undefined && !Array.isArray(bedrooms)) {
      return res.status(400).json({ error: 'Bedrooms must be an array' })
    }

    if (amenityRatings !== undefined && amenityRatings !== null && typeof amenityRatings !== 'object') {
      return res.status(400).json({ error: 'Amenity ratings must be an object' })
    }

    const budgetMin = budget.min
    const budgetMax = budget.max
    
    // Fetch all properties from DB
    const connection = await pool.getConnection()
    const [properties] = await connection.query('SELECT * FROM properties ORDER BY id LIMIT 10000')
    connection.release()
    
    console.log(`✅ Fetched ${properties.length} properties from database`)
    
    // Calculate score for each property
    const scoredProperties = properties.map((property, index) => {
      const propertyPrice = parseFloat(property.resale_price) || 0
      
      const priceScore = calculatePriceScore(propertyPrice, budgetMin, budgetMax)
      const locationScore = calculateLocationScore(property.town, region)
      const typeScore = calculateTypeScore(property.flat_type, propertyTypes)
      const bedroomScore = calculateBedroomScore(property.flat_type, bedrooms)
      const amenitiesScore = calculateAmenitiesScore(amenityRatings)
      
      const finalScore = calculatePropertyScore(
        priceScore,
        locationScore,
        typeScore,
        bedroomScore,
        amenitiesScore
      )
      
      return {
        ...property,
        originalIndex: index, // Store original index for linking to detail page
        score: finalScore,
        scoreBreakdown: {
          priceScore,
          locationScore,
          typeScore,
          bedroomScore,
          amenitiesScore
        }
      }
    })
    
    // Sort by score descending
    scoredProperties.sort((a, b) => b.score - a.score)
    
    // Limit to top 1000 properties to avoid localStorage quota issues
    const limitedProperties = scoredProperties.slice(0, 1000)
    
    console.log(`📊 Returning top ${limitedProperties.length} scored properties`)
    
    res.json({ properties: limitedProperties })
  } catch (err) {
    console.error('Error calculating scores:', err)
    res.status(500).json({ error: 'Failed to calculate property scores', details: err.message })
  }
})

module.exports = router
