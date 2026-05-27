const Notification = require('../models/Notification');

// ─── GET NOTIFICATIONS (for logged-in user) ────────────────────────────────
// @route  GET /api/notifications
const getNotifications = async (req, res) => {
    try {
        const query = { userId: req.user._id };
        // For pump-scoped users (not super admin), also filter by pump
        if (req.user.pumpId) query.pumpId = req.user.pumpId;

        const notifications = await Notification.find(query)
            .sort({ createdAt: -1 })
            .limit(50);

        const unreadCount = await Notification.countDocuments({ ...query, isRead: false });

        res.json({ notifications, unreadCount });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ─── MARK ONE AS READ ──────────────────────────────────────────────────────
// @route  PUT /api/notifications/:id/read
const markNotificationRead = async (req, res) => {
    try {
        const query = { _id: req.params.id, userId: req.user._id };
        if (req.user.pumpId) query.pumpId = req.user.pumpId;

        const notification = await Notification.findOneAndUpdate(
            query,
            { isRead: true },
            { new: true }
        );
        if (!notification) return res.status(404).json({ message: 'Notification not found' });
        res.json(notification);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ─── MARK ALL AS READ ──────────────────────────────────────────────────────
// @route  PUT /api/notifications/read-all
const markAllNotificationsRead = async (req, res) => {
    try {
        const query = { userId: req.user._id, isRead: false };
        if (req.user.pumpId) query.pumpId = req.user.pumpId;

        await Notification.updateMany(query, { isRead: true });
        res.json({ message: 'All notifications marked as read' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ─── DELETE ONE NOTIFICATION ───────────────────────────────────────────────
// @route  DELETE /api/notifications/:id
const deleteNotification = async (req, res) => {
    try {
        const query = { _id: req.params.id, userId: req.user._id };
        if (req.user.pumpId) query.pumpId = req.user.pumpId;

        await Notification.findOneAndDelete(query);
        res.json({ message: 'Notification deleted' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ─── DELETE ALL READ NOTIFICATIONS ────────────────────────────────────────
// @route  DELETE /api/notifications/clear-read
const clearReadNotifications = async (req, res) => {
    try {
        const query = { userId: req.user._id, isRead: true };
        if (req.user.pumpId) query.pumpId = req.user.pumpId;

        await Notification.deleteMany(query);
        res.json({ message: 'Read notifications cleared' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    getNotifications,
    markNotificationRead,
    markAllNotificationsRead,
    deleteNotification,
    clearReadNotifications
};
