const mongoose = require('mongoose');

const redemptionSchema = new mongoose.Schema({
    pumpId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Pump',
        required: true,
        index: true
    },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    points: { type: Number, required: true },
    status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' },
    requestDate: { type: Date, default: Date.now },
    processedDate: { type: Date },
    remainingAmount: { type: Number } // Track unused portion of approved redemption
});

redemptionSchema.index({ pumpId: 1, userId: 1 });
redemptionSchema.index({ pumpId: 1, status: 1 });

module.exports = mongoose.model('Redemption', redemptionSchema);
