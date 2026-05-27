const Promotion = require('../models/Promotion');
const User = require('../models/User');
const notify = require('../utils/notifyUser');

// ─── GET ALL PROMOTIONS ────────────────────────────────────────────────────────
// @route   GET /api/promotions
const getPromotions = async (req, res) => {
    const pumpId = req.user.pumpId;
    try {
        let query = { pumpId };
        if (req.user.role === 'customer') {
            const today = new Date();
            query = {
                pumpId,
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

// ─── CREATE PROMOTION ──────────────────────────────────────────────────────────
// @route   POST /api/promotions
const createPromotion = async (req, res) => {
    const pumpId = req.user.pumpId;
    try {
        const { title, description, code, discountType, discountValue, startDate, endDate, applicableFuelTypes, minTransactionAmount } = req.body;

        const promotionExists = await Promotion.findOne({ code, pumpId });
        if (promotionExists) {
            return res.status(400).json({ message: 'Promotion code already exists for this pump' });
        }

        const promotion = await Promotion.create({
            pumpId,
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

        // Notify all active customers of this pump about the new promotion (fire-and-forget)
        setImmediate(async () => {
            try {
                const customers = await User.find({ pumpId, role: 'customer', isActive: { $ne: false } }).select('_id').lean();
                for (const c of customers) {
                    await notify({
                        pumpId,
                        userId: c._id,
                        title: '🎉 New Promotion!',
                        message: `${title}: ${description || 'Check out the latest offer at your pump!'}`,
                        type: 'info',
                        category: 'promotion',
                        link: '/customer/dashboard'
                    });
                }
            } catch { /**/ }
        });
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// ─── UPDATE PROMOTION ──────────────────────────────────────────────────────────
// @route   PUT /api/promotions/:id
const updatePromotion = async (req, res) => {
    const pumpId = req.user.pumpId;
    try {
        const promotion = await Promotion.findOne({ _id: req.params.id, pumpId });
        if (!promotion) {
            return res.status(404).json({ message: 'Promotion not found' });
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

// ─── DELETE PROMOTION ──────────────────────────────────────────────────────────
// @route   DELETE /api/promotions/:id
const deletePromotion = async (req, res) => {
    const pumpId = req.user.pumpId;
    try {
        const promotion = await Promotion.findOne({ _id: req.params.id, pumpId });
        if (!promotion) {
            return res.status(404).json({ message: 'Promotion not found' });
        }
        await promotion.deleteOne();
        res.json({ message: 'Promotion removed' });
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

module.exports = { getPromotions, createPromotion, updatePromotion, deletePromotion };
