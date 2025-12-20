const axios = require('axios');

const REGISTER_URL = 'https://fuelsync-q1m3.onrender.com/api/auth/register';
const PROFILE_URL = 'https://fuelsync-q1m3.onrender.com/api/users/profile';

const testUser = {
    name: 'Test Profile',
    email: `test_profile_${Date.now()}@example.com`,
    password: 'password123',
    role: 'customer'
};

async function verifyProfile() {
    try {
        // 1. Register to get token
        console.log('Registering user...');
        const regResponse = await axios.post(REGISTER_URL, testUser);
        const token = regResponse.data.token;
        console.log('Got token:', token ? 'YES' : 'NO');

        // 2. Fetch Profile
        console.log('Fetching Profile...');
        const response = await axios.get(PROFILE_URL, {
            headers: { Authorization: `Bearer ${token}` }
        });

        console.log('Profile Response Status:', response.status);
        if (response.data) {
            if (response.data.referralCode) {
                console.log('SUCCESS: Profile returned Referral Code:', response.data.referralCode);
            } else {
                console.log('FAILURE: Profile did NOT return referral code.');
            }
        }
    } catch (error) {
        console.error('Error in profile verification:', error.response ? error.response.data : error.message);
    }
}

verifyProfile();
