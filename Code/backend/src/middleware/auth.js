const jwt = require('jsonwebtoken')

// Require JWT_SECRET to be set - no fallback for security
const JWT_SECRET = process.env.JWT_SECRET
if (!JWT_SECRET) {
  console.error('FATAL: JWT_SECRET environment variable is required')
  process.exit(1)
}

/**
 * Middleware to verify agent JWT token
 */
function verifyAgentToken(req, res, next) {
  const authHeader = req.headers.authorization
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Authorization token required' })
  }

  const token = authHeader.split(' ')[1]
  try {
    const decoded = jwt.verify(token, JWT_SECRET)
    if (!decoded.agentId) {
      return res.status(403).json({ error: 'Agent access required' })
    }
    req.agent = decoded
    next()
  } catch (err) {
    return res.status(401).json({ error: 'Invalid or expired token' })
  }
}

/**
 * Middleware to verify admin JWT token
 */
function verifyAdminToken(req, res, next) {
  const authHeader = req.headers.authorization
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Authorization token required' })
  }

  const token = authHeader.split(' ')[1]
  try {
    const decoded = jwt.verify(token, JWT_SECRET)
    if (decoded.role !== 'admin') {
      return res.status(403).json({ error: 'Admin access required' })
    }
    req.admin = decoded
    next()
  } catch (err) {
    return res.status(401).json({ error: 'Invalid or expired token' })
  }
}

/**
 * Get JWT_SECRET for signing tokens
 */
function getJwtSecret() {
  return JWT_SECRET
}

module.exports = {
  verifyAgentToken,
  verifyAdminToken,
  getJwtSecret,
  JWT_SECRET
}
