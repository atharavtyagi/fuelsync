const mongoose = require('mongoose');

const transactionSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    fuelType: { type: String, required: true }, // e.g., Petrol, Diesel, CNG
    liters: { type: Number, required: true },
    amount: { type: Number, required: true },
    pointsEarned: { type: Number, required: true },
    isDoublePoints: { type: Boolean, default: false },
    redeemedPoints: { type: Number, default: 0 },
    date: { type: Date, default: Date.now },
});

module.exports = mongoose.model('Transaction', transactionSchema);
