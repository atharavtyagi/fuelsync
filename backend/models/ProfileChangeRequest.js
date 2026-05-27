const mongoose = require('mongoose');

const profileChangeRequestSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    pumpId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Pump',
        required: true
    },
    // Snapshot of what the customer wants to change
    requestedChanges: {
        name:    { type: String, trim: true },
        phone:   { type: String, trim: true },
        address: { type: String, trim: true },
        bio:     { type: String, trim: true },
    },
    // Original values at time of request (for owner to compare)
    originalValues: {
        name:    { type: String },
        phone:   { type: String },
        address: { type: String },
        bio:     { type: String },
    },
    status: {
        type: String,
        enum: ['pending', 'approved', 'rejected'],
        default: 'pending'
    },
    reviewedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        default: null
    },
    reviewedAt: {
        type: Date,
        default: null
    },
    rejectionReason: {
        type: String,
        default: ''
    }
}, { timestamps: true });

// Only 1 pending request per user at a time
profileChangeRequestSchema.index({ userId: 1, status: 1 });

module.exports = mongoose.model('ProfileChangeRequest', profileChangeRequestSchema);
