const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');
dotenv.config({ path: path.resolve(__dirname, '../.env') });

const User = require('../models/User');

const MONGO_URI = process.env.MONGO_URI;

async function seedAdminOnly() {
    try {
        if (!MONGO_URI) {
            throw new Error('MONGO_URI is not defined in environment variables');
        }

        await mongoose.connect(MONGO_URI);
        console.log('✅ Connected to MongoDB');

        const email = process.env.SUPER_ADMIN_EMAIL || 'fuelsync1@gmail.com';
        const password = process.env.SUPER_ADMIN_PASSWORD || 'Fuelsync@2026';

        // Check if a superadmin exists (by role)
        let superAdmin = await User.findOne({ role: 'superadmin' });
        if (superAdmin) {
            superAdmin.email = email;
            superAdmin.password = password;
            await superAdmin.save();
            console.log(`✅ Updated existing Super Admin credentials to: ${email}`);
        } else {
            await User.create({
                name: 'FuelSync Super Admin',
                email,
                password,
                role: 'superadmin',
                isActive: true
            });
            console.log(`✅ Created new Super Admin: ${email}`);
        }

    } catch (error) {
        console.error('❌ Seeding Super Admin failed:', error);
    } finally {
        await mongoose.disconnect();
        process.exit(0);
    }
}

seedAdminOnly();
