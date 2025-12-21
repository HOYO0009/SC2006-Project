const express = require('express')
const pool = require('../db')
const jwt = require('jsonwebtoken')
const router = express.Router()

// Require JWT_SECRET to be set - no fallback for security
const JWT_SECRET = process.env.JWT_SECRET
if (!JWT_SECRET) {
  console.error('FATAL: JWT_SECRET environment variable is required')
  process.exit(1)
}

function getUserIdFromToken(req) {
  const auth = req.headers.authorization
  if (!auth) return null
  const token = auth.split(' ')[1]
  try {
    const decoded = jwt.verify(token, JWT_SECRET)
    return decoded.userId
  } catch {
    return null
  }
}

// GET /api/favourites
router.get('/', async (req, res) => {
  const userId = getUserIdFromToken(req)
  if (!userId) return res.status(401).json({ error: 'Unauthorized' })
  const [rows] = await pool.execute('SELECT property_id FROM favourites WHERE user_id = ?', [userId])
  res.json({ favourites: rows.map(r => r.property_id) })
})

// POST /api/favourites
router.post('/', async (req, res) => {
  const userId = getUserIdFromToken(req)
  const { property_id } = req.body
  if (!userId || !property_id) return res.status(400).json({ error: 'Missing fields' })
  try {
    await pool.execute('INSERT IGNORE INTO favourites (user_id, property_id) VALUES (?, ?)', [userId, property_id])
    res.json({ success: true })
  } catch (err) {
    res.status(500).json({ error: 'Failed to add favourite' })
  }
})

// DELETE /api/favourites/:property_id
router.delete('/:property_id', async (req, res) => {
  const userId = getUserIdFromToken(req)
  const { property_id } = req.params
  if (!userId || !property_id) return res.status(400).json({ error: 'Missing fields' })
  try {
    await pool.execute('DELETE FROM favourites WHERE user_id = ? AND property_id = ?', [userId, property_id])
    res.json({ success: true })
  } catch (err) {
    res.status(500).json({ error: 'Failed to remove favourite' })
  }
})

module.exports = router
