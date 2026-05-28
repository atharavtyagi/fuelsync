const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema({
    pumpId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Pump',
        required: false,
        index: true
    },
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        index: true
    },
    title:   { type: String, required: true },
    message: { type: String, required: true },
    type:    { type: String, enum: ['info', 'success', 'warning', 'error'], default: 'info' },
    // Category helps frontend show the right icon
    category: {
        type: String,
        enum: ['transaction', 'points', 'profile', 'promotion', 'reward', 'feedback', 'system', 'customer'],
        default: 'system'
    },
    // Optional deep-link for clicking the notification
    link:    { type: String, default: '' },
    isRead:  { type: Boolean, default: false },
}, { timestamps: true });

notificationSchema.index({ pumpId: 1, userId: 1, isRead: 1, createdAt: -1 });

module.exports = mongoose.model('Notification', notificationSchema);
