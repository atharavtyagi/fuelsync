const mongoose = require('mongoose');

const fuelPriceSchema = new mongoose.Schema({
    pumpId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Pump',
        required: true,
        index: true
    },
    fuelType: { type: String, required: true, enum: ['Petrol', 'Diesel', 'CNG'] },
    price: { type: Number, required: true },
    date: { type: Date, default: Date.now },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
}, {
    timestamps: true
});

// Compound unique: one price per fuel type per pump
fuelPriceSchema.index({ pumpId: 1, fuelType: 1 }, { unique: true });

module.exports = mongoose.model('FuelPrice', fuelPriceSchema);
