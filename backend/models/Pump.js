const mongoose = require('mongoose');

const pumpSchema = new mongoose.Schema({
    name: { type: String, required: true, trim: true },
    slug: {
        type: String,
        required: true,
        unique: true,
        trim: true,
        lowercase: true,
        match: [/^[a-z0-9-]+$/, 'Slug can only contain lowercase letters, numbers, and hyphens']
    },
    ownerName: { type: String, required: true },
    companyName: { type: String, trim: true },
    businessEmail: { type: String, required: true },
    phone: { type: String },
    address: { type: String },
    state: { type: String },
    pincode: { type: String },
    // Business/regulatory info
    gstNumber: { type: String, trim: true, uppercase: true },
    licenseNumber: { type: String, trim: true },
    dealershipType: { type: String },
    fuelTypes: [{ type: String, enum: ['Petrol', 'Premium Petrol', 'Diesel', 'CNG', 'LPG', 'EV Charging'] }],
    numNozzles: { type: String },
    operatingHours: {
        opening: { type: String, default: '06:00' },
        closing: { type: String, default: '22:00' },
        is24Hours: { type: Boolean, default: false }
    },
    logo: { type: String },
    themeColor: { type: String, default: '#15803d' }, // Default dark green
    subscriptionPlan: {
        type: String,
        enum: ['Starter', 'Standard', 'Enterprise'],
        default: 'Starter'
    },
    subscriptionStatus: {
        type: String,
        enum: ['pending', 'active', 'trial', 'suspended', 'cancelled'],
        default: 'pending'
    },
    billingCycle: {
        type: String,
        enum: ['monthly', 'quarterly', 'yearly'],
        default: 'monthly'
    },
    trialEndDate: { type: Date, default: () => new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) },
    renewalDate: { type: Date },
    isActive: { type: Boolean, default: true },
    // Plan limits
    maxStaff: { type: Number, default: 2 },
    maxCustomers: { type: Number, default: 100 },
}, {
    timestamps: true
});

// Auto-generate slug from name if not provided
pumpSchema.statics.generateSlug = function (name) {
    return name
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9\s-]/g, '')
        .replace(/\s+/g, '-')
        .replace(/-+/g, '-');
};

// Plan limits helper
pumpSchema.methods.getPlanLimits = function () {
    const limits = {
        Starter: { maxStaff: 2, maxCustomers: 100, features: ['basic_analytics', 'transactions', 'loyalty'] },
        Standard: { maxStaff: 10, maxCustomers: 500, features: ['analytics', 'transactions', 'loyalty', 'promotions', 'feedback'] },
        Enterprise: { maxStaff: -1, maxCustomers: -1, features: ['all'] }
    };
    return limits[this.subscriptionPlan] || limits.Starter;
};

// Enforce theme color based on company name
pumpSchema.pre('save', function () {
    const colors = {
        'Indian Oil': '#f97316',
        'HPCL': '#1e40af',
        'BPCL': '#eab308',
        'Nayara Energy': '#06b6d4',
        'Reliance BP': '#16a34a',
        'Shell': '#ef4444'
    };
    
    if (this.companyName && colors[this.companyName]) {
        this.themeColor = colors[this.companyName];
    } else {
        const RANDOM_COLORS = ['#ec4899', '#8b5cf6', '#6366f1', '#14b8a6', '#f43f5e', '#a855f7', '#d946ef', '#10b981'];
        if (!this.themeColor || this.themeColor === '#15803d' || this.themeColor === '#f97316') {
            this.themeColor = RANDOM_COLORS[Math.floor(Math.random() * RANDOM_COLORS.length)];
        }
    }
});

module.exports = mongoose.model('Pump', pumpSchema);
