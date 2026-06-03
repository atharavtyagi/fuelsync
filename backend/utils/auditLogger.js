const AuditLog = require('../models/AuditLog');

/**
 * Utility helper to record audit logs for tracking activity.
 */
const logAction = async ({ req, userId, pumpId, action, details, targetId, targetModel }) => {
    try {
        let finalUserId = userId;
        let finalPumpId = pumpId;
        let ipAddress = '';

        if (req) {
            if (req.user) {
                if (!finalUserId) finalUserId = req.user._id;
                if (!finalPumpId) finalPumpId = req.user.pumpId;
            }
            ipAddress = req.headers['x-forwarded-for'] || req.socket.remoteAddress || '';
        }

        // Clean up IP address format
        if (ipAddress && ipAddress.includes('::ffff:')) {
            ipAddress = ipAddress.replace('::ffff:', '');
        }

        if (!finalUserId || !finalPumpId) {
            console.error(`[Audit Log Skip] Missing userId or pumpId for action: ${action}`);
            return;
        }

        await AuditLog.create({
            pumpId: finalPumpId,
            userId: finalUserId,
            action,
            details,
            targetId,
            targetModel,
            ipAddress
        });
    } catch (err) {
        console.error('Failed to create Audit Log entry:', err);
    }
};

module.exports = { logAction };
