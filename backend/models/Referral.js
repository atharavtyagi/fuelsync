const mongoose = require('mongoose');

const referralSchema = new mongoose.Schema({
    pumpId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Pump',
        required: true,
        index: true
    },
    referrerId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        index: true
    },
    referredId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        index: true
    },
    points: {
        type: Number,
        required: true
    },
    requiredLiters: {
        type: Number,
        default: 0
    },
    accumulatedLiters: {
        type: Number,
        default: 0
    },
    requiredAmount: {
        type: Number,
        default: 0
    },
    accumulatedAmount: {
        type: Number,
        default: 0
    },
    status: {
        type: String,
        enum: ['pending', 'completed'],
        default: 'pending',
        index: true
    },
    date: {
        type: Date,
        default: Date.now
    }
});

// Indexes for fast lookups
referralSchema.index({ pumpId: 1, referrerId: 1 });
referralSchema.index({ pumpId: 1, referredId: 1 });

module.exports = mongoose.model('Referral', referralSchema);
