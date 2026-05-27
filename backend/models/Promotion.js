const mongoose = require('mongoose');

const promotionSchema = mongoose.Schema({
    pumpId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Pump',
        required: true,
        index: true
    },
    title: { type: String, required: true },
    description: { type: String, required: true },
    code: { type: String, required: true },
    discountType: { type: String, enum: ['percentage', 'fixed'], required: true },
    discountValue: { type: Number, required: true },
    startDate: { type: Date, required: true },
    endDate: { type: Date, required: true },
    isActive: { type: Boolean, default: true },
    applicableFuelTypes: [{ type: String, enum: ['Petrol', 'Diesel', 'CNG', 'Electric'] }],
    minTransactionAmount: { type: Number, default: 0 }
}, {
    timestamps: true
});

// Compound unique: same code can exist in different pumps, but not within same pump
promotionSchema.index({ code: 1, pumpId: 1 }, { unique: true });
promotionSchema.index({ pumpId: 1, isActive: 1 });

module.exports = mongoose.model('Promotion', promotionSchema);
