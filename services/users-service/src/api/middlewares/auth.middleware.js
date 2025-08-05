const jwt = require('jsonwebtoken');
const { redisClient } = require('../../config/redis');
require('dotenv').config();

const authenticateToken = async (req, res, next) => {
  // 1. Get the token from the Authorization header
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1]; // Format: "Bearer TOKEN"

  // 2. If no token is provided, deny access
  if (!token) {
    return res.status(401).json({
      success: false,
      error: { code: 'UNAUTHORIZED', message: 'Access token is required.' }
    });
  }

  // 3. Verify the token
  try {
    // 1. Verify the token signature and expiration
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // 2. NEW: Check if the token has been blocklisted in Redis
    const isBlocklisted = await redisClient.get(`bl_${decoded.jti}`);
    if (isBlocklisted) {
      return res.status(401).json({
        success: false,
        error: { code: 'UNAUTHORIZED', message: 'Token has been invalidated. Please log in again.' }
      });
    }
    
    // 3. Attach payload to request and proceed
    req.user = decoded;
    next();
  } catch (err) {
    return res.status(403).json({
      success: false,
      error: { code: 'FORBIDDEN', message: 'Invalid or expired token.' }
    });
  }
};

module.exports = { authenticateToken };