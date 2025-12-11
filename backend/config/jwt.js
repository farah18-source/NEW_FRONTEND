/**
 * JWT Configuration
 * Contains JWT secret and expiration settings
 */

module.exports = {
  secret: process.env.JWT_SECRET || 'fallback-secret-key-change-in-production',
  expiresIn: process.env.JWT_EXPIRE || '24h', // 24 hours for cookie-based auth
  cookieName: 'authToken',
};







