const express = require('express')
const pool = require('../db')
const router = express.Router()

// POST /api/inquiries - Submit a new inquiry
router.post('/', async (req, res) => {
  try {
    const { agentId, propertyId, customerName, customerEmail, customerPhone, message } = req.body

    if (!agentId || !propertyId || !customerName || !customerEmail || !customerPhone) {
      return res.status(400).json({ error: 'All fields are required' })
    }

    const connection = await pool.getConnection()
    
    const [result] = await connection.query(
      'INSERT INTO inquiries (agent_id, property_id, customer_name, customer_email, customer_phone, message) VALUES (?, ?, ?, ?, ?, ?)',
      [agentId, propertyId, customerName, customerEmail, customerPhone, message || '']
    )

    connection.release()

    res.status(201).json({ 
      message: 'Inquiry submitted successfully',
      inquiryId: result.insertId
    })
  } catch (error) {
    console.error('Error submitting inquiry:', error)
    res.status(500).json({ error: 'Failed to submit inquiry' })
  }
})

// GET /api/inquiries/agent/:agentId - Get all inquiries for an agent
router.get('/agent/:agentId', async (req, res) => {
  try {
    const agentId = parseInt(req.params.agentId, 10)
    if (isNaN(agentId)) {
      return res.status(400).json({ error: 'Invalid agent ID' })
    }

    const connection = await pool.getConnection()
    
    const [inquiries] = await connection.query(
      `SELECT 
        i.*,
        p.block,
        p.street_name,
        p.town,
        p.flat_type,
        p.resale_price
      FROM inquiries i
      LEFT JOIN properties p ON i.property_id = p.id
      WHERE i.agent_id = ?
      ORDER BY i.created_at DESC`,
      [agentId]
    )

    connection.release()

    res.json({ inquiries })
  } catch (error) {
    console.error('Error fetching inquiries:', error)
    res.status(500).json({ error: 'Failed to fetch inquiries' })
  }
})

// GET /api/inquiries/agent/:agentId/count - Get count of inquiries for an agent
router.get('/agent/:agentId/count', async (req, res) => {
  try {
    const agentId = parseInt(req.params.agentId, 10)
    if (isNaN(agentId)) {
      return res.status(400).json({ error: 'Invalid agent ID' })
    }

    const connection = await pool.getConnection()
    
    const [result] = await connection.query(
      'SELECT COUNT(*) as count FROM inquiries WHERE agent_id = ?',
      [agentId]
    )

    connection.release()

    res.json({ count: result[0].count })
  } catch (error) {
    console.error('Error fetching inquiry count:', error)
    res.status(500).json({ error: 'Failed to fetch inquiry count' })
  }
})

// PATCH /api/inquiries/:id/status - Update inquiry status
router.patch('/:id/status', async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10)
    if (isNaN(id)) {
      return res.status(400).json({ error: 'Invalid inquiry ID' })
    }

    const { status } = req.body

    if (!['new', 'read', 'replied'].includes(status)) {
      return res.status(400).json({ error: 'Invalid status' })
    }

    const connection = await pool.getConnection()

    await connection.query(
      'UPDATE inquiries SET status = ? WHERE id = ?',
      [status, id]
    )

    connection.release()

    res.json({ message: 'Status updated successfully' })
  } catch (error) {
    console.error('Error updating inquiry status:', error)
    res.status(500).json({ error: 'Failed to update status' })
  }
})

module.exports = router
