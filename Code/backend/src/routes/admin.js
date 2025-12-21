const express = require('express')
const bcrypt = require('bcrypt')
const jwt = require('jsonwebtoken')
const rateLimit = require('express-rate-limit')
const pool = require('../db')
const { verifyAdminToken, getJwtSecret } = require('../middleware/auth')
const router = express.Router()

// Rate limiter for admin login - stricter limits (3 attempts per 30 minutes)
const adminLoginLimiter = rateLimit({
  windowMs: 30 * 60 * 1000, // 30 minutes
  max: 3, // 3 attempts
  message: { error: 'Too many admin login attempts, please try again after 30 minutes' },
  standardHeaders: true,
  legacyHeaders: false,
})

// POST /api/admin/login
router.post('/admin/login', adminLoginLimiter, async (req, res) => {
  const { email, password } = req.body
  
  console.log('🔐 Admin login attempt:', email)
  
  try {
    const connection = await pool.getConnection()
    
    // Find admin by email
    const [rows] = await connection.query(
      'SELECT * FROM admins WHERE email = ?',
      [email]
    )
    
    connection.release()
    
    if (rows.length === 0) {
      console.log('❌ Admin not found')
      return res.status(401).json({ error: 'Invalid credentials' })
    }
    
    const admin = rows[0]
    
    // Compare password
    const isValidPassword = await bcrypt.compare(password, admin.password)
    
    if (!isValidPassword) {
      console.log('❌ Invalid password')
      return res.status(401).json({ error: 'Invalid credentials' })
    }
    
    // Generate JWT token
    const token = jwt.sign(
      { adminId: admin.id, email: admin.email, role: 'admin' },
      getJwtSecret(),
      { expiresIn: '7d' }
    )
    
    console.log('✅ Admin login successful:', admin.id, admin.name, admin.email)
    
    res.json({
      token,
      adminId: admin.id,
      name: admin.name,
      email: admin.email
    })
  } catch (err) {
    console.error('❌ Admin login error:', err)
    res.status(500).json({ error: 'Login failed', details: err.message })
  }
})

// GET /api/admin/users - Get all users (protected)
router.get('/admin/users', verifyAdminToken, async (req, res) => {
  console.log('📋 Fetching all users')
  
  try {
    const connection = await pool.getConnection()
    
    const [rows] = await connection.query(
      'SELECT id, name, email, phone_number, created_at FROM users ORDER BY created_at DESC'
    )
    
    connection.release()
    
    console.log(`✅ Fetched ${rows.length} users`)
    res.json(rows)
  } catch (err) {
    console.error('❌ Error fetching users:', err)
    res.status(500).json({ error: 'Failed to fetch users', details: err.message })
  }
})

// GET /api/admin/agents - Get all agents (protected)
router.get('/admin/agents', verifyAdminToken, async (req, res) => {
  console.log('📋 Fetching all agents')
  
  try {
    const connection = await pool.getConnection()
    
    const [rows] = await connection.query(
      'SELECT id, name, email, phone_number, license_id, created_at FROM agents ORDER BY created_at DESC'
    )
    
    connection.release()
    
    console.log(`✅ Fetched ${rows.length} agents`)
    res.json(rows)
  } catch (err) {
    console.error('❌ Error fetching agents:', err)
    res.status(500).json({ error: 'Failed to fetch agents', details: err.message })
  }
})

// GET /api/admin/stats - Get dashboard statistics (protected)
router.get('/admin/stats', verifyAdminToken, async (req, res) => {
  console.log('📊 Fetching admin dashboard stats')
  
  try {
    const connection = await pool.getConnection()
    
    // Get counts
    const [userCount] = await connection.query('SELECT COUNT(*) as count FROM users')
    const [agentCount] = await connection.query('SELECT COUNT(*) as count FROM agents')
    const [propertyCount] = await connection.query('SELECT COUNT(*) as count FROM properties')
    
    connection.release()
    
    const stats = {
      totalUsers: userCount[0].count,
      totalAgents: agentCount[0].count,
      totalProperties: propertyCount[0].count
    }
    
    console.log('✅ Stats:', stats)
    res.json(stats)
  } catch (err) {
    console.error('❌ Error fetching stats:', err)
    res.status(500).json({ error: 'Failed to fetch stats', details: err.message })
  }
})

module.exports = router
