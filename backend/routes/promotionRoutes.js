const express = require('express');
const router = express.Router();
const { getPromotions, createPromotion, updatePromotion, deletePromotion } = require('../controllers/promotionController');
const { protect, requireRoles, checkSubscription } = require('../middleware/authMiddleware');

router.use(protect, checkSubscription);

router.route('/')
    .get(getPromotions)
    .post(requireRoles('owner'), createPromotion);

router.route('/:id')
    .put(requireRoles('owner'), updatePromotion)
    .delete(requireRoles('owner'), deletePromotion);

module.exports = router;
