const axios = require('axios');

const LOGIN_URL = 'https://fuelsync-q1m3.onrender.com/api/auth/login';

// Use a user known to exist or create one first. 
// Since verify_referral.js just ran, we can use that user if we stored the creds.
// But verify_referral.js uses a random email. 
// Let's create a specific user for this test, or just use the random one if we can capture it.
// Better: Create a new user specifically for login test.

const testUser = {
    name: 'Test Login',
    email: `test_login_${Date.now()}@example.com`,
    password: 'password123',
    role: 'customer'
};

const REGISTER_URL = 'https://fuelsync-q1m3.onrender.com/api/auth/register';

async function verifyLogin() {
    try {
        // 1. Register
        console.log('Registering user...');
        await axios.post(REGISTER_URL, testUser);

        // 2. Login
        console.log('Logging in...');
        const response = await axios.post(LOGIN_URL, {
            email: testUser.email,
            password: testUser.password
        });

        console.log('Login Response Status:', response.status);
        if (response.data) {
            if (response.data.referralCode) {
                console.log('SUCCESS: Login returned Referral Code:', response.data.referralCode);
            } else {
                console.log('FAILURE: Login did NOT return referral code.');
            }
        }
    } catch (error) {
        console.error('Error in login verification:', error.response ? error.response.data : error.message);
    }
}

verifyLogin();
