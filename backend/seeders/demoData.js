const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');
const path = require('path');
dotenv.config({ path: path.resolve(__dirname, '../.env') });

const Pump = require('../models/Pump');
const User = require('../models/User');
const Transaction = require('../models/Transaction');
const FuelPrice = require('../models/FuelPrice');
const Promotion = require('../models/Promotion');
const Notification = require('../models/Notification');
const Settings = require('../models/Settings');

const MONGO_URI = process.env.MONGO_URI;

const DEMO_PUMPS = [
    {
        name: 'HP Fuels Laxmi Nagar',
        slug: 'hp-fuels-laxmi',
        ownerName: 'Rajesh Sharma',
        businessEmail: 'rajesh@hpfuels.com',
        phone: '9876543210',
        address: 'Plot 12, Laxmi Nagar, New Delhi - 110092',
        subscriptionPlan: 'Standard',
        subscriptionStatus: 'active',
        companyName: 'HPCL',
        themeColor: '#1e40af'
    },
    {
        name: 'Tyagi Petroleum',
        slug: 'tyagi-petroleum',
        ownerName: 'Atharav Tyagi',
        businessEmail: 'atharav@tyagipetrol.com',
        phone: '9988776655',
        address: 'NH-58, Meerut Road, Ghaziabad - 201001',
        subscriptionPlan: 'Enterprise',
        subscriptionStatus: 'active',
        companyName: 'Indian Oil',
        themeColor: '#f97316'
    },
    {
        name: 'Green Fuel Station',
        slug: 'green-fuel',
        ownerName: 'Priya Verma',
        businessEmail: 'priya@greenfuel.com',
        phone: '9123456789',
        address: 'Sector 18, Noida, UP - 201301',
        subscriptionPlan: 'Starter',
        subscriptionStatus: 'trial',
        companyName: 'Reliance BP',
        themeColor: '#16a34a'
    }
];

const FUEL_PRICES = {
    Petrol: 96.72,
    Diesel: 89.62,
    CNG: 76.59
};

async function hashPassword(password) {
    const salt = await bcrypt.genSalt(10);
    return bcrypt.hash(password, salt);
}

function generateReferralCode(name) {
    return name.substring(0, 3).toUpperCase() + Math.floor(1000 + Math.random() * 9000);
}

async function seedSuperAdmin() {
    const email = process.env.SUPER_ADMIN_EMAIL || 'fuelsync1@gmail.com';
    const password = process.env.SUPER_ADMIN_PASSWORD || 'Fuelsync@2026';

    const existing = await User.findOne({ email });
    if (existing) {
        console.log('✅ Super Admin already exists:', email);
        return;
    }

    await User.create({
        name: 'FuelSync Super Admin',
        email,
        password,
        role: 'superadmin',
        isActive: true
    });

    console.log('✅ Super Admin created:', email, '| Password:', password);
}

async function seedPump(pumpData) {
    console.log(`\n🏪 Seeding pump: ${pumpData.name}`);

    // Create pump
    let pump = await Pump.findOne({ slug: pumpData.slug });
    if (!pump) {
        pump = await Pump.create(pumpData);
    } else {
        console.log(`   ↳ Pump already exists, using existing`);
    }

    // Create settings for pump
    const existingSettings = await Settings.findOne({ pumpId: pump._id });
    if (!existingSettings) {
        await Settings.create({
            pumpId: pump._id,
            branding: {
                businessName: pump.name,
                themeColor: pump.themeColor
            }
        });
    }

    // Create fuel prices
    for (const [fuelType, price] of Object.entries(FUEL_PRICES)) {
        await FuelPrice.findOneAndUpdate(
            { pumpId: pump._id, fuelType },
            { pumpId: pump._id, fuelType, price, date: new Date() },
            { upsert: true, new: true }
        );
    }
    console.log('   ✅ Fuel prices set');

    // Create owner
    const ownerEmail = pumpData.businessEmail;
    let owner = await User.findOne({ email: ownerEmail });
    if (!owner) {
        owner = await User.create({
            name: pumpData.ownerName,
            email: ownerEmail,
            password: 'Owner@123',
            role: 'owner',
            pumpId: pump._id,
            referralCode: generateReferralCode(pumpData.ownerName),
            isActive: true
        });
        console.log(`   ✅ Owner: ${ownerEmail} | Password: Owner@123`);
    } else {
        console.log(`   ↳ Owner already exists`);
    }

    // Create staff
    const staffNames = ['Staff Member 1', 'Staff Member 2'];
    for (let i = 0; i < 2; i++) {
        const staffEmail = `staff${i + 1}.${pumpData.slug.replace(/-/g, '')}@fuelsync.demo`;
        let staff = await User.findOne({ email: staffEmail });
        if (!staff) {
            staff = await User.create({
                name: staffNames[i],
                email: staffEmail,
                password: 'Staff@123',
                role: 'staff',
                pumpId: pump._id,
                isActive: true
            });
        }
    }
    console.log(`   ✅ 2 Staff members created | Password: Staff@123`);

    // Create customers
    const customerNames = [
        'Amit Kumar', 'Sunita Devi', 'Rahul Gupta', 'Pooja Singh',
        'Vikas Jain', 'Meena Rao', 'Deepak Tiwari', 'Anjali Mishra',
        'Suresh Patel', 'Kavita Nair'
    ];

    const customers = [];
    for (let i = 0; i < 10; i++) {
        const customerEmail = `customer${i + 1}.${pumpData.slug.replace(/-/g, '')}@fuelsync.demo`;
        let customer = await User.findOne({ email: customerEmail });
        if (!customer) {
            customer = await User.create({
                name: customerNames[i],
                email: customerEmail,
                password: 'Customer@123',
                role: 'customer',
                pumpId: pump._id,
                points: Math.floor(Math.random() * 2000),
                referralCode: generateReferralCode(customerNames[i]),
                isActive: true,
                phone: `9${Math.floor(100000000 + Math.random() * 900000000)}`
            });
        }
        customers.push(customer);
    }
    console.log(`   ✅ 10 Customers created | Password: Customer@123`);

    // Create transactions for the past 30 days
    const fuelTypes = ['Petrol', 'Diesel', 'CNG'];
    const txCount = await Transaction.countDocuments({ pumpId: pump._id });

    if (txCount < 30) {
        for (let day = 29; day >= 0; day--) {
            const date = new Date();
            date.setDate(date.getDate() - day);
            date.setHours(Math.floor(8 + Math.random() * 12), Math.floor(Math.random() * 60));

            const txPerDay = Math.floor(2 + Math.random() * 6);
            for (let t = 0; t < txPerDay; t++) {
                const customer = customers[Math.floor(Math.random() * customers.length)];
                const fuelType = fuelTypes[Math.floor(Math.random() * fuelTypes.length)];
                const liters = Math.round((5 + Math.random() * 45) * 10) / 10;
                const pricePerLiter = FUEL_PRICES[fuelType];
                const amount = Math.round(liters * pricePerLiter);
                const pointsEarned = Math.floor(amount / 100);
                const isDoublePoints = Math.random() > 0.8;

                await Transaction.create({
                    pumpId: pump._id,
                    userId: customer._id,
                    fuelType,
                    liters,
                    amount,
                    pointsEarned: isDoublePoints ? pointsEarned * 2 : pointsEarned,
                    isDoublePoints,
                    date
                });
            }
        }
        console.log(`   ✅ 30 days of transaction data created`);
    } else {
        console.log(`   ↳ Transactions already exist`);
    }

    // Create a promotion
    const promoCount = await Promotion.countDocuments({ pumpId: pump._id });
    if (promoCount === 0) {
        const futureDate = new Date();
        futureDate.setMonth(futureDate.getMonth() + 1);

        await Promotion.create({
            pumpId: pump._id,
            title: 'Summer Savings',
            description: 'Get 10% off on all Petrol purchases this summer!',
            code: `SUMMER${pumpData.slug.substring(0, 3).toUpperCase()}`,
            discountType: 'percentage',
            discountValue: 10,
            startDate: new Date(),
            endDate: futureDate,
            isActive: true,
            applicableFuelTypes: ['Petrol'],
            minTransactionAmount: 500
        });
        console.log(`   ✅ Sample promotion created`);
    }

    return pump;
}

async function main() {
    try {
        await mongoose.connect(MONGO_URI);
        console.log('✅ Connected to MongoDB\n');
        console.log('🌱 Starting FuelSync SaaS Demo Data Seeder...\n');

        // Seed super admin
        await seedSuperAdmin();

        // Seed each demo pump
        for (const pumpData of DEMO_PUMPS) {
            await seedPump(pumpData);
        }

        console.log('\n🎉 Seeding complete!\n');
        console.log('═══════════════════════════════════════════════════');
        console.log('📋 DEMO ACCOUNTS SUMMARY');
        console.log('═══════════════════════════════════════════════════');
        console.log('SUPER ADMIN:');
        console.log(`  Email: ${process.env.SUPER_ADMIN_EMAIL || 'fuelsync1@gmail.com'}`);
        console.log(`  Password: ${process.env.SUPER_ADMIN_PASSWORD || 'Fuelsync@2026'}`);
        console.log('\nPUMP OWNERS:');
        DEMO_PUMPS.forEach(p => {
            console.log(`  ${p.name}: ${p.businessEmail} | Owner@123`);
        });
        console.log('\nSTAFF (per pump): staff1.<slug>@fuelsync.demo | Staff@123');
        console.log('CUSTOMERS: customer1-10.<slug>@fuelsync.demo | Customer@123');
        console.log('\nSLUG-BASED CUSTOMER REGISTRATION URLS:');
        DEMO_PUMPS.forEach(p => {
            console.log(`  http://localhost:5173/join/${p.slug}`);
        });
        console.log('═══════════════════════════════════════════════════\n');

    } catch (error) {
        console.error('❌ Seeding failed:', error);
    } finally {
        await mongoose.disconnect();
        process.exit(0);
    }
}

main();
