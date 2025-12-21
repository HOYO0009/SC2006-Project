const express = require('express');
const router = express.Router();
const bcrypt = require('bcrypt');
const db = require('../db');
const { verifyAgentToken, getJwtSecret } = require('../middleware/auth');
const { loginLimiter, signupLimiter } = require('../middleware/rate-limit');

router.post('/login', loginLimiter, async (req, res) => {
  const { email, password } = req.body;
  try {
    const [rows] = await db.query('SELECT * FROM agents WHERE email = ?', [email]);
    if (rows.length === 0) return res.status(404).json({ error: 'No agent account found with this email', errorType: 'email_not_found' });
    const agent = rows[0];
    const valid = await bcrypt.compare(password, agent.password);
    if (!valid) return res.status(401).json({ error: 'Incorrect password', errorType: 'wrong_password' });
    const jwt = require('jsonwebtoken');
    const token = jwt.sign({ agentId: agent.id, email: agent.email }, getJwtSecret(), { expiresIn: '7d' });
    res.json({ 
      token,
      agentId: agent.id,
      name: agent.name,
      email: agent.email
    });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Agent signup
router.post('/signup', signupLimiter, async (req, res) => {
  const { name, email, password, license_id, phone_number } = req.body;
  if (!name || !email || !password || !license_id) return res.status(400).json({ error: 'Missing fields' });
  try {
    const [existing] = await db.query('SELECT id FROM agents WHERE email = ?', [email]);
    if (existing.length > 0) return res.status(409).json({ error: 'Email already registered' });
    const hash = await bcrypt.hash(password, 10);
    await db.query('INSERT INTO agents (name, email, password, license_id, phone_number) VALUES (?, ?, ?, ?, ?)', [name, email, hash, license_id, phone_number]);
    res.status(201).json({ message: 'Agent account created' });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Get agent's active listings count
router.get('/:agentId/listings/count', async (req, res) => {
  try {
    const { agentId } = req.params;
    const [result] = await db.query('SELECT COUNT(*) as count FROM properties WHERE agent_id = ?', [agentId]);
    res.json({ count: result[0].count });
  } catch (err) {
    console.error('Error fetching listings count:', err);
    res.status(500).json({ error: 'Failed to fetch listings count' });
  }
});

module.exports = router;
