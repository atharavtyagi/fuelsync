const mongoose = require('mongoose');

const fuelPriceSchema = new mongoose.Schema({
    fuelType: { type: String, required: true, enum: ['Petrol', 'Diesel', 'CNG'] },
    price: { type: Number, required: true },
    date: { type: Date, default: Date.now },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
}, {
    timestamps: true
});

module.exports = mongoose.model('FuelPrice', fuelPriceSchema);
