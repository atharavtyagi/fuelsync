const mongoose = require('mongoose');

const platformFeedbackSchema = new mongoose.Schema({
    // Who submitted it
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    // Which pump they belong to (null for super-admin themselves)
    pumpId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Pump',
        default: null
    },
    // customer | owner | staff
    userRole: {
        type: String,
        enum: ['customer', 'owner', 'staff'],
        required: true
    },
    rating: {
        type: Number,
        min: 1,
        max: 5,
        required: function() {
            return !['Bug Report', 'Support'].includes(this.category);
        }
    },
    ticketNumber: {
        type: String,
        unique: true,
        sparse: true
    },
    category: {
        type: String,
        enum: ['UI/UX', 'Performance', 'Features', 'Pricing', 'Support', 'Bug Report', 'Other'],
        default: 'Other'
    },
    comment: {
        type: String,
        required: true,
        trim: true,
        maxlength: 1000
    },
    isRead: {
        type: Boolean,
        default: false
    },
    status: {
        type: String,
        enum: ['open', 'resolved'],
        default: 'open'
    },
    comments: [
        {
            senderId: {
                type: mongoose.Schema.Types.ObjectId,
                ref: 'User',
                required: true
            },
            senderRole: {
                type: String,
                required: true
            },
            senderName: {
                type: String,
                required: true
            },
            text: {
                type: String,
                required: true
            },
            createdAt: {
                type: Date,
                default: Date.now
            }
        }
    ]
}, { timestamps: true });

platformFeedbackSchema.pre('save', async function(next) {
    if (!this.ticketNumber && ['Bug Report', 'Support'].includes(this.category)) {
        let unique = false;
        let tNo;
        while (!unique) {
            tNo = 'FS-' + Math.floor(100000 + Math.random() * 900000);
            const exists = await this.constructor.findOne({ ticketNumber: tNo });
            if (!exists) {
                unique = true;
            }
        }
        this.ticketNumber = tNo;
    }
    next();
});

module.exports = mongoose.model('PlatformFeedback', platformFeedbackSchema);
