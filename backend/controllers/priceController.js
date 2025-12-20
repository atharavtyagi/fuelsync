const FuelPrice = require('../models/FuelPrice');

// @desc    Get latest fuel prices
// @route   GET /api/prices
const getPrices = async (req, res) => {
    try {
        // Get the latest price for each fuel type
        const petrol = await FuelPrice.findOne({ fuelType: 'Petrol' }).sort({ createdAt: -1 });
        const diesel = await FuelPrice.findOne({ fuelType: 'Diesel' }).sort({ createdAt: -1 });
        const cng = await FuelPrice.findOne({ fuelType: 'CNG' }).sort({ createdAt: -1 });

        const prices = [
            { _id: petrol?._id || 'p1', fuelType: 'Petrol', price: petrol ? petrol.price : 0, updatedAt: petrol?.updatedAt },
            { _id: diesel?._id || 'd1', fuelType: 'Diesel', price: diesel ? diesel.price : 0, updatedAt: diesel?.updatedAt },
            { _id: cng?._id || 'c1', fuelType: 'CNG', price: cng ? cng.price : 0, updatedAt: cng?.updatedAt }
        ];

        res.json(prices);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Update fuel prices
// @route   POST /api/prices
const updatePrice = async (req, res) => {
    const { fuelType, price } = req.body;
    console.log("Update Price Request:", req.body);
    console.log("User:", req.user);

    try {
        const newPrice = await FuelPrice.findOneAndUpdate(
            { fuelType },
            { price, updatedBy: req.user._id, date: Date.now() },
            { new: true, upsert: true }
        );

        res.status(200).json(newPrice);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = { getPrices, updatePrice };
