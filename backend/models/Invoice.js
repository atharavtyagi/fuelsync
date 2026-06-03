const mongoose = require('mongoose');

/**
 * FuelSync invoices are generated based on recorded fuel transactions and do not calculate separate GST/VAT values. 
 * The transaction amount represents the final amount paid by the customer.
 */
const invoiceSchema = new mongoose.Schema({
    invoiceNumber: {
        type: String,
        required: true,
        unique: true,
        index: true
    },
    pumpId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Pump',
        required: true,
        index: true
    },
    transactionId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Transaction',
        required: true,
        index: true
    },
    customerId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        index: true
    },
    customerName: {
        type: String,
        required: true
    },
    customerPhone: {
        type: String,
        default: ''
    },
    date: {
        type: Date,
        default: Date.now,
        index: true
    },
    fuelType: {
        type: String,
        required: true
    },
    liters: {
        type: Number,
        required: true
    },
    amount: {
        type: Number,
        required: true
    },
    pricePerLiter: {
        type: Number,
        required: true
    },
    pointsEarned: {
        type: Number,
        default: 0
    },
    redeemedPoints: {
        type: Number,
        default: 0
    },
    paymentMethod: {
        type: String,
        enum: ['Cash', 'UPI', 'Card', 'Points'],
        default: 'Cash'
    },
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('Invoice', invoiceSchema);
