const Promotion = require('../models/Promotion');

// @desc    Get all promotions (Admin sees all, Customer sees active only)
// @route   GET /api/promotions
// @access  Private
const getPromotions = async (req, res) => {
    try {
        let query = {};
        // If user is not admin, only show active and valid dates
        if (req.user.role !== 'admin') {
            const today = new Date();
            query = {
                isActive: true,
                startDate: { $lte: today },
                endDate: { $gte: today }
            };
        }

        const promotions = await Promotion.find(query).sort({ createdAt: -1 });
        res.json(promotions);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Create a promotion
// @route   POST /api/promotions
// @access  Private/Admin
const createPromotion = async (req, res) => {
    try {
        const { title, description, code, discountType, discountValue, startDate, endDate, applicableFuelTypes, minTransactionAmount } = req.body;

        const promotionExists = await Promotion.findOne({ code });
        if (promotionExists) {
            return res.status(400).json({ message: 'Promotion code already exists' });
        }

        const promotion = await Promotion.create({
            title,
            description,
            code,
            discountType,
            discountValue,
            startDate,
            endDate,
            applicableFuelTypes,
            minTransactionAmount
        });

        res.status(201).json(promotion);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// @desc    Update a promotion
// @route   PUT /api/promotions/:id
// @access  Private/Admin
const updatePromotion = async (req, res) => {
    try {
        const promotion = await Promotion.findById(req.params.id);

        if (!promotion) {
            res.status(404);
            throw new Error('Promotion not found');
        }

        const updatedPromotion = await Promotion.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true }
        );

        res.json(updatedPromotion);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// @desc    Delete a promotion
// @route   DELETE /api/promotions/:id
// @access  Private/Admin
const deletePromotion = async (req, res) => {
    try {
        const promotion = await Promotion.findById(req.params.id);

        if (!promotion) {
            res.status(404);
            throw new Error('Promotion not found');
        }

        await promotion.deleteOne();
        res.json({ message: 'Promotion removed' });
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

module.exports = {
    getPromotions,
    createPromotion,
    updatePromotion,
    deletePromotion
};
