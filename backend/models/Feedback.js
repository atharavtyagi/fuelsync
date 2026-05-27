const mongoose = require('mongoose');

const feedbackSchema = mongoose.Schema({
    pumpId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Pump',
        required: true,
        index: true
    },
    user: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        ref: 'User'
    },
    rating: {
        type: Number,
        required: true,
        min: 1,
        max: 5
    },
    category: {
        type: String,
        required: true,
        enum: ['Service', 'App', 'Fuel Quality', 'Other']
    },
    comment: {
        type: String,
        required: true
    },
    isRead: {
        type: Boolean,
        default: false
    }
}, {
    timestamps: true
});

feedbackSchema.index({ pumpId: 1, createdAt: -1 });

module.exports = mongoose.model('Feedback', feedbackSchema);
