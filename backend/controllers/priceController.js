const FuelPrice = require('../models/FuelPrice');
const Pump = require('../models/Pump');
const { logAction } = require('../utils/auditLogger');

// ─── GET PRICES ────────────────────────────────────────────────────────────────
// @route   GET /api/prices
// Returns prices only for the fuel types this pump actually sells.
const getPrices = async (req, res) => {
    const pumpId = req.user.pumpId;
    try {
        // Get the pump to know its fuel types
        const pump = await Pump.findById(pumpId).select('fuelTypes');
        const fuelTypes = pump?.fuelTypes?.length > 0
            ? pump.fuelTypes
            : ['Petrol', 'Diesel', 'CNG']; // sensible default

        // Fetch latest price for each fuel type this pump sells
        const prices = await Promise.all(
            fuelTypes.map(async (fuelType) => {
                const record = await FuelPrice.findOne({ pumpId, fuelType }).sort({ createdAt: -1 });
                return {
                    _id:       record?._id  || `${fuelType.toLowerCase().replace(' ', '_')}_default`,
                    fuelType,
                    price:     record?.price ?? null,   // null = "not set yet"
                    updatedAt: record?.updatedAt || null,
                };
            })
        );

        res.json(prices);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ─── UPDATE PRICE ──────────────────────────────────────────────────────────────
// @route   POST /api/prices
// Only allows updating a fuel type that the pump has registered.
const updatePrice = async (req, res) => {
    const { fuelType, price } = req.body;
    const pumpId = req.user.pumpId;

    try {
        // Validate fuel type belongs to this pump
        const pump = await Pump.findById(pumpId).select('fuelTypes');
        if (pump?.fuelTypes?.length > 0 && !pump.fuelTypes.includes(fuelType)) {
            return res.status(400).json({
                message: `${fuelType} is not a registered fuel type for this pump.`
            });
        }

        const newPrice = await FuelPrice.findOneAndUpdate(
            { fuelType, pumpId },
            { price, updatedBy: req.user._id, date: Date.now(), pumpId },
            { new: true, upsert: true }
        );

        await logAction({
            req,
            action: 'PRICE_UPDATE',
            details: `Updated price of ${fuelType} to ₹${price}/L.`,
            targetId: newPrice._id,
            targetModel: 'FuelPrice'
        });

        res.status(200).json(newPrice);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = { getPrices, updatePrice };
