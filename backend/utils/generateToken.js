const jwt = require('jsonwebtoken');

/**
 * Generate JWT token with pumpId and role embedded
 * @param {string} id - User ID
 * @param {string} role - User role
 * @param {string|null} pumpId - Pump ID (null for superadmin)
 */
const generateToken = (id, role, pumpId = null) => {
    const payload = { id, role };
    if (pumpId) payload.pumpId = pumpId;
    return jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '30d' });
};

module.exports = generateToken;
