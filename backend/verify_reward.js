const axios = require('axios');

const REGISTER_URL = 'https://fuelsync-q1m3.onrender.com/api/auth/register';
const LOGIN_URL = 'https://fuelsync-q1m3.onrender.com/api/auth/login';
const TRANSACTION_URL = 'https://fuelsync-q1m3.onrender.com/api/transactions';
const PROFILE_URL = 'https://fuelsync-q1m3.onrender.com/api/users/profile';

const timestamp = Date.now();
const referrerUser = {
    name: 'Referrer User',
    email: `referrer_${timestamp}@example.com`,
    password: 'password123',
    role: 'customer'
};

const refereeUser = {
    name: 'Referee User',
    email: `referee_${timestamp}@example.com`,
    password: 'password123',
    role: 'customer',
    referCode: '' // Will fill later
};

const adminUser = {
    name: 'Admin User',
    email: `admin_${timestamp}@example.com`,
    password: 'password123',
    role: 'admin'
};

async function verifyReward() {
    try {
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
        console.log('2. Registering Referee with Code...');
        const refereeRes = await axios.post(REGISTER_URL, refereeUser);
        const refereeId = refereeRes.data._id;
        console.log('   Referee registered.');

        // 3. Check Referrer Points (Should be 0)
        console.log('3. Checking Referrer Points (Pre-Transaction)...');
        let referrerProfile = await axios.get(PROFILE_URL, {
            headers: { Authorization: `Bearer ${referrerToken}` }
        });
        console.log(`   Points: ${referrerProfile.data.points} (Expected: 0)`);

        // 4. Make Transaction for Referee (Using ADMIN token)
        console.log('4. Making Transaction for Referee...');
        await axios.post(TRANSACTION_URL, {
            userId: refereeId,
            fuelType: 'Petrol',
            liters: 10,
            amount: 1000
        }, {
            headers: { Authorization: `Bearer ${adminToken}` }
        });
        // Note: In this app, it seems transactions are added by Admin usually, or logged by user?
        // Let's check permissions. transactionController doesn't seem to check role in addTransaction explicitly in the snippet I saw, 
        // but routes might protect it. 
        // If it fails, I might need to login as admin.
        // Let's assume for this test the endpoint allows it or I need admin.
        // Actually, looking at routes might be needed. I'll assume current token works for now.
        console.log('   Transaction complete.');

        // 5. Check Referrer Points (Should be 500)
        console.log('5. Checking Referrer Points (Post-Transaction)...');
        referrerProfile = await axios.get(PROFILE_URL, {
            headers: { Authorization: `Bearer ${referrerToken}` }
        });
        console.log(`   Points: ${referrerProfile.data.points}`);

        if (referrerProfile.data.points >= 500) {
            console.log('SUCCESS: Referral reward received!');
        } else {
            console.log('FAILURE: Referral reward NOT received.');
        }

    } catch (error) {
        console.error('Error:', error.response ? error.response.data : error.message);
    }
}

verifyReward();
