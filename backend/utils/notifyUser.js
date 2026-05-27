/**
 * notifyUser.js — Shared helper to create a notification for any user.
 * Import this in any controller where you need to fire a notification.
 *
 * Usage:
 *   const notify = require('../utils/notifyUser');
 *   await notify({ pumpId, userId, title, message, type, category, link });
 */
const Notification = require('../models/Notification');

const notify = async ({ pumpId, userId, title, message, type = 'info', category = 'system', link = '' }) => {
    try {
        await Notification.create({ pumpId, userId, title, message, type, category, link });
    } catch (err) {
        // Never throw — notification failure should not break the main action
        console.error('[notify] Failed to create notification:', err.message);
    }
};

module.exports = notify;
