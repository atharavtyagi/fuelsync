const express = require('express');
const router = express.Router();
const {
    getPromotions,
    createPromotion,
    updatePromotion,
    deletePromotion
} = require('../controllers/promotionController');
const { protect, admin } = require('../middleware/authMiddleware');

router.route('/')
    .get(protect, getPromotions)
    .post(protect, admin, createPromotion);

router.route('/:id')
    .put(protect, admin, updatePromotion)
    .delete(protect, admin, deletePromotion);

module.exports = router;
