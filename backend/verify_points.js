const axios = require('axios');

const REGISTER_URL = 'https://fuelsync-q1m3.onrender.com/api/auth/register';
const LOGIN_URL = 'https://fuelsync-q1m3.onrender.com/api/auth/login';
const TRANSACTION_URL = 'https://fuelsync-q1m3.onrender.com/api/transactions';
const PROFILE_URL = 'https://fuelsync-q1m3.onrender.com/api/users/profile';

const timestamp = Date.now();
const testUser = {
    name: 'Points Test User',
    email: `points_test_${timestamp}@example.com`,
    password: 'password123',
    role: 'customer'
};

const adminUser = {
    name: 'Admin User',
    email: `admin_pts_${timestamp}@example.com`,
    password: 'password123',
    role: 'admin'
};

async function verifyPoints() {
    try {
        // 0. Register Admin
        console.log('0. Registering Admin...');
        const adminRes = await axios.post(REGISTER_URL, adminUser);
        const adminToken = adminRes.data.token;

        // 1. Register User
        console.log('1. Registering User...');
        const userRes = await axios.post(REGISTER_URL, testUser);
        const userToken = userRes.data.token;
        const userId = userRes.data._id;

        let profile = await axios.get(PROFILE_URL, { headers: { Authorization: `Bearer ${userToken}` } });
        console.log(`   Initial Points: ${profile.data.points}`);

        // 2. Add Transaction (1000 INR -> 10 Points)
        console.log('2. Adding Transaction (1000 INR)...');
        await axios.post(TRANSACTION_URL, {
            userId: userId,
            fuelType: 'Petrol',
            liters: 10,
            amount: 1000
        }, { headers: { Authorization: `Bearer ${adminToken}` } });

        // 3. Check Points Again
        console.log('3. Checking Points...');
        profile = await axios.get(PROFILE_URL, { headers: { Authorization: `Bearer ${userToken}` } });
        console.log(`   Updated Points: ${profile.data.points}`);

        if (profile.data.points === 10) { // 1000 / 100 = 10
            console.log('SUCCESS: Points updated in DB.');
        } else {
            console.log('FAILURE: Points NOT updated in DB.');
        }

    } catch (error) {
        console.error('Error:', error.response ? error.response.data : error.message);
    }
}

verifyPoints();
