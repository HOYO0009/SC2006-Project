const express = require('express')
const bcrypt = require('bcrypt')
const jwt = require('jsonwebtoken')
const pool = require('../db')
const { getJwtSecret } = require('../middleware/auth')
const { loginLimiter, signupLimiter } = require('../middleware/rate-limit')
const router = express.Router()

// POST /api/auth/signup
router.post('/signup', signupLimiter, async (req, res) => {
  const { name, email, password, phone_number } = req.body
  if (!name || !email || !password) return res.status(400).json({ error: 'Missing fields' })
  const [rows] = await pool.execute('SELECT id FROM users WHERE email = ?', [email])
  if (rows.length > 0) return res.status(409).json({ error: 'Email already registered' })
  const password_hash = await bcrypt.hash(password, 10)
  const [result] = await pool.execute(
    'INSERT INTO users (name, email, password_hash, phone_number) VALUES (?, ?, ?, ?)',
    [name, email, password_hash, phone_number]
  )
  const userId = result.insertId
  const token = jwt.sign({ userId, email }, getJwtSecret(), { expiresIn: '7d' })
  return res.status(201).json({ user: { id: userId, name, email, phone_number }, token })
})

// POST /api/auth/login
router.post('/login', loginLimiter, async (req, res) => {
  const { email, password } = req.body
  if (!email || !password) return res.status(400).json({ error: 'Missing fields' })
  const [rows] = await pool.execute('SELECT id, name, email, password_hash, phone_number FROM users WHERE email = ?', [email])
  if (rows.length === 0) return res.status(404).json({ error: 'No account found with this email', errorType: 'email_not_found' })
  const user = rows[0]
  const match = await bcrypt.compare(password, user.password_hash)
  if (!match) return res.status(401).json({ error: 'Incorrect password', errorType: 'wrong_password' })
  const token = jwt.sign({ userId: user.id, email }, getJwtSecret(), { expiresIn: '7d' })
  return res.json({ user: { id: user.id, name: user.name, email, phone_number: user.phone_number }, token })
})

// GET /api/users/:id - Get user by ID
router.get('/users/:id', async (req, res) => {
  try {
    const { id } = req.params
    const [rows] = await pool.execute('SELECT id, name, email, phone_number FROM users WHERE id = ?', [id])
    if (rows.length === 0) return res.status(404).json({ error: 'User not found' })
    return res.json(rows[0])
  } catch (err) {
    console.error('Error fetching user:', err)
    return res.status(500).json({ error: 'Failed to fetch user data' })
  }
})

module.exports = router
