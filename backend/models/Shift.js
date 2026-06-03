const mongoose = require('mongoose');

const shiftSchema = new mongoose.Schema({
    pumpId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Pump',
        required: true,
        index: true
    },
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        index: true
    },
    loginTime: {
        type: Date,
        default: Date.now,
        required: true
    },
    logoutTime: {
        type: Date
    },
    transactionsCount: {
        type: Number,
        default: 0
    },
    revenueGenerated: {
        type: Number,
        default: 0
    },
    rewardsProcessed: {
        type: Number,
        default: 0
    },
    isActive: {
        type: Boolean,
        default: true
    }
}, {
    timestamps: true
});

// Compound indexes
shiftSchema.index({ pumpId: 1, userId: 1 });
shiftSchema.index({ pumpId: 1, isActive: 1 });

module.exports = mongoose.model('Shift', shiftSchema);
