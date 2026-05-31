const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const helmet = require('helmet');
const compression = require('compression');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// ─── SECURITY MIDDLEWARE ──────────────────────────────────────────────────────
app.use(helmet());
app.use(compression()); // Compress responses

// ─── CORS ─────────────────────────────────────────────────────────────────────
const allowedOrigins = [
    process.env.FRONTEND_URL || 'http://localhost:5173',
    'http://localhost:5173',
    'http://localhost:5174',
    'http://localhost:3000'
];

app.use(cors({
    origin: (origin, callback) => {
        if (!origin || allowedOrigins.includes(origin)) {
            callback(null, true);
        } else {
            callback(new Error('Not allowed by CORS'));
        }
    },
    credentials: true
}));

// ─── BODY PARSING ─────────────────────────────────────────────────────────────
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// ─── DATABASE CONNECTION ──────────────────────────────────────────────────────
const seedSuperAdminOnStartup = async () => {
    try {
        const User = require('./models/User');
        const email = process.env.SUPER_ADMIN_EMAIL || 'fuelsync1@gmail.com';
        const password = process.env.SUPER_ADMIN_PASSWORD || 'Fuelsync@2026';

        let superAdmin = await User.findOne({ role: 'superadmin' });
        if (superAdmin) {
            superAdmin.email = email;
            superAdmin.password = password;
            await superAdmin.save();
            console.log(`✅ Updated existing Super Admin credentials on startup: ${email}`);
            return;
        }

        await User.create({
            name: 'FuelSync Super Admin',
            email,
            password,
            role: 'superadmin',
            isActive: true
        });
        console.log(`✅ Seeded Super Admin on startup: ${email}`);
    } catch (err) {
        console.error('❌ Error seeding Super Admin on startup:', err.message);
    }
};

const migratePumpThemeColors = async () => {
    try {
        const Pump = require('./models/Pump');
        const pumps = await Pump.find({});
        console.log(`🔍 Checking theme colors for ${pumps.length} pumps...`);
        let updatedCount = 0;
        for (const pump of pumps) {
            const originalColor = pump.themeColor;
            await pump.save();
            if (pump.themeColor !== originalColor) {
                updatedCount++;
            }
        }
        if (updatedCount > 0) {
            console.log(`✅ Successfully migrated/updated ${updatedCount} pump theme colors.`);
        } else {
            console.log(`ℹ️ All pump theme colors are up to date.`);
        }
    } catch (err) {
        console.error('❌ Error migrating pump theme colors:', err.message);
    }
};

const migrateTicketNumbers = async () => {
    try {
        const PlatformFeedback = require('./models/PlatformFeedback');
        const tickets = await PlatformFeedback.find({
            category: { $in: ['Bug Report', 'Support'] },
            ticketNumber: { $exists: false }
        });
        if (tickets.length > 0) {
            console.log(`🔍 Migrating ${tickets.length} legacy tickets to assign unique ticket numbers...`);
            let count = 0;
            for (const ticket of tickets) {
                let unique = false;
                let tNo;
                while (!unique) {
                    tNo = 'FS-' + Math.floor(100000 + Math.random() * 900000);
                    const exists = await PlatformFeedback.findOne({ ticketNumber: tNo });
                    if (!exists) {
                        unique = true;
                    }
                }
                ticket.ticketNumber = tNo;
                await ticket.save();
                count++;
            }
            console.log(`✅ Successfully assigned ticket numbers to ${count} legacy tickets.`);
        } else {
            console.log(`ℹ️ All ticket numbers are up to date.`);
        }
    } catch (err) {
        console.error('❌ Error migrating ticket numbers:', err.message);
    }
};

mongoose.connect(process.env.MONGO_URI)
    .then(() => {
        console.log('✅ MongoDB Connected');
        seedSuperAdminOnStartup();
        migratePumpThemeColors();
        migrateTicketNumbers();
    })
    .catch(err => {
        console.error('❌ MongoDB connection error:', err);
        process.exit(1);
    });

// ─── ROUTES ───────────────────────────────────────────────────────────────────
const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');
const transactionRoutes = require('./routes/transactionRoutes');
const rewardRoutes = require('./routes/rewardRoutes');
const adminRoutes = require('./routes/adminRoutes');
const priceRoutes = require('./routes/priceRoutes');
const promotionRoutes = require('./routes/promotionRoutes');
const feedbackRoutes = require('./routes/feedbackRoutes');
const notificationRoutes = require('./routes/notificationRoutes');
const settingsRoutes = require('./routes/settingsRoutes');
const pumpRoutes = require('./routes/pumpRoutes');
const superAdminRoutes = require('./routes/superAdminRoutes');
const platformFeedbackRoutes = require('./routes/platformFeedbackRoutes');
const profileChangeRequestRoutes = require('./routes/profileChangeRequestRoutes');

app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/transactions', transactionRoutes);
app.use('/api/rewards', rewardRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/prices', priceRoutes);
app.use('/api/promotions', promotionRoutes);
app.use('/api/feedback', feedbackRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/settings', settingsRoutes);
app.use('/api/pump', pumpRoutes);
app.use('/api/super-admin', superAdminRoutes);
app.use('/api/platform-feedback', platformFeedbackRoutes);
app.use('/api/profile-requests', profileChangeRequestRoutes);

// ─── HEALTH CHECK ─────────────────────────────────────────────────────────────
app.get('/', (req, res) => {
    res.json({
        message: 'FuelSync SaaS API is running 🚀',
        version: '2.0.0',
        status: 'healthy',
        timestamp: new Date().toISOString()
    });
});

app.get('/health', (req, res) => {
    res.json({ status: 'ok', uptime: process.uptime() });
});

// ─── ERROR HANDLER ────────────────────────────────────────────────────────────
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(err.status || 500).json({
        message: err.message || 'Internal Server Error',
        ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
    });
});

// ─── 404 ──────────────────────────────────────────────────────────────────────
app.use((req, res) => {
    res.status(404).json({ message: `Route ${req.originalUrl} not found` });
});

// ─── START SERVER ─────────────────────────────────────────────────────────────
app.listen(PORT, () => {
    console.log(`🚀 FuelSync SaaS Server running on port ${PORT}`);
    console.log(`📊 Environment: ${process.env.NODE_ENV || 'development'}`);
});
