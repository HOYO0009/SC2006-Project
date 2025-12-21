const express = require('express')
const router = express.Router()

// POST /api/auth/logout
router.post('/logout', (req, res) => {
  // For stateless JWT, logout is a no-op (client just deletes token)
  // Optionally, you could blacklist the token here if you implement a blacklist
  res.json({ success: true })
})

module.exports = router
