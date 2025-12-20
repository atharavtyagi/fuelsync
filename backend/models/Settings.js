const mongoose = require('mongoose');

const settingsSchema = mongoose.Schema({
    general: {
        appName: { type: String, default: 'FuelSync' },
        currency: { type: String, default: '₹' },
        pointsPerUnit: { type: Number, default: 1 },
        timezone: { type: String, default: 'Asia/Kolkata (IST)' }
    },
    security: {
        require2FA: { type: Boolean, default: false },
        passwordExpiryDays: { type: Number, default: 90 },
        sessionTimeoutMins: { type: Number, default: 30 }
    },
    notifications: {
        emailAlerts: { type: Boolean, default: true },
        mobilePush: { type: Boolean, default: true },
        adminDigests: { type: Boolean, default: true }
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('Settings', settingsSchema);
