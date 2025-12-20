const axios = require('axios');

const PORT = 5001;
const REGISTER_URL = `http://localhost:${PORT}/api/auth/register`;
const LOGIN_URL = `http://localhost:${PORT}/api/auth/login`;
const TRANSACTION_URL = `http://localhost:${PORT}/api/transactions`;
const PROFILE_URL = `http://localhost:${PORT}/api/users/profile`;

const timestamp = Date.now();
const referrerUser = {
    name: 'Referrer User',
    email: `referrer_adb_${timestamp}@example.com`,
    password: 'password123',
    role: 'customer'
};

const refereeUser = {
    name: 'Referee User',
    email: `referee_adb_${timestamp}@example.com`,
    password: 'password123',
    role: 'customer',
    referCode: '' // Will fill later
};

const adminUser = {
    name: 'Admin User',
    email: `admin_adb_${timestamp}@example.com`,
    password: 'password123',
    role: 'admin'
};

async function verifyReward() {
    try {
        console.log(`Targeting PORT ${PORT}`);

        // 0. Register Admin
        console.log('0. Registering Admin...');
        const adminRes = await axios.post(REGISTER_URL, adminUser);
        const adminToken = adminRes.data.token;
        console.log('   Admin registered.');

        // 1. Register Referrer
        console.log('1. Registering Referrer...');
        const refRes = await axios.post(REGISTER_URL, referrerUser);
        const referrerToken = refRes.data.token;
        const referrerCode = refRes.data.referralCode;
        console.log(`   Referrer registered. Code: ${referrerCode}`);

        // 2. Register Referee with Code
        refereeUser.referCode = referrerCode;
        console.log(`2. Registering Referee with Code: '${refereeUser.referCode}'...`);
        const refereeRes = await axios.post(REGISTER_URL, refereeUser);
        const refereeId = refereeRes.data._id;
        console.log('   Referee registered.');

        // 3. Make Transaction (Admin)
        console.log('3. Making Transaction for Referee...');
        await axios.post(TRANSACTION_URL, {
            userId: refereeId,
            fuelType: 'Petrol',
            liters: 10,
            amount: 1000
        }, {
            headers: { Authorization: `Bearer ${adminToken}` }
        });
        console.log('   Transaction complete.');

        // 4. Check Referrer
        const referrerProfile = await axios.get(PROFILE_URL, {
            headers: { Authorization: `Bearer ${referrerToken}` }
        });
        console.log(`   Referrer Points: ${referrerProfile.data.points}`);

    } catch (error) {
        console.error('Error:', error.response ? error.response.data : error.message);
    }
}

verifyReward();
