const mongoose = require('mongoose');

const redemptionSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    points: { type: Number, required: true },
    status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' },
    requestDate: { type: Date, default: Date.now },
    processedDate: { type: Date },
    remainingAmount: { type: Number } // Track unused portion of approved redemption
});

module.exports = mongoose.model('Redemption', redemptionSchema);
