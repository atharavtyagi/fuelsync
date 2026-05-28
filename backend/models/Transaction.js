const mongoose = require('mongoose');

const transactionSchema = new mongoose.Schema({
    pumpId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Pump',
        required: true,
        index: true
    },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    fuelType: { type: String, required: true }, // Petrol, Diesel, CNG
    liters: { type: Number, required: true },
    amount: { type: Number, required: true },
    pointsEarned: { type: Number, required: true },
    isDoublePoints: { type: Boolean, default: false },
    redeemedPoints: { type: Number, default: 0 },
    date: { type: Date, default: Date.now },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: false }
});

// Compound index for tenant-scoped queries
transactionSchema.index({ pumpId: 1, date: -1 });
transactionSchema.index({ pumpId: 1, userId: 1 });
transactionSchema.index({ pumpId: 1, createdBy: 1 });

module.exports = mongoose.model('Transaction', transactionSchema);
