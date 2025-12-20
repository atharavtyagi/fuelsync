const mongoose = require('mongoose');

const promotionSchema = mongoose.Schema({
    title: { type: String, required: true },
    description: { type: String, required: true },
    code: { type: String, required: true, unique: true },
    discountType: { type: String, enum: ['percentage', 'fixed'], required: true },
    discountValue: { type: Number, required: true },
    startDate: { type: Date, required: true },
    endDate: { type: Date, required: true },
    isActive: { type: Boolean, default: true },
    applicableFuelTypes: [{ type: String, enum: ['Petrol', 'Diesel', 'CNG', 'Electric'] }], // Optional: restrict to specific fuels
    minTransactionAmount: { type: Number, default: 0 }
}, {
    timestamps: true
});

module.exports = mongoose.model('Promotion', promotionSchema);
