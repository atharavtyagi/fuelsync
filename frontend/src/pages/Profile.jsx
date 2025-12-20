import React, { useState, useEffect } from 'react';
import axios from 'axios';
import config from '../config';
import { useAuth } from '../context/AuthContext';
import { User, Phone, MapPin, Mail, Save, Edit2, Copy, Tag } from 'lucide-react';
import { motion } from 'framer-motion';

const Profile = () => {
    const { user: authUser, login } = useAuth(); // login used to update context
    const [profile, setProfile] = useState({
        name: '',
        email: '',
        phone: '',
        address: '',
        bio: '',
        referralCode: ''
    });
    const [isEditing, setIsEditing] = useState(false);
    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState('');

    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const configHeaders = {
                    headers: { Authorization: `Bearer ${authUser.token}` },
                };
                const { data } = await axios.get(`${config.API_URL}/users/profile`, configHeaders);
                setProfile({
                    name: data.name || '',
                    email: data.email || '',
                    phone: data.phone || '',
                    address: data.address || '',
                    bio: data.bio || '',
                    referralCode: data.referralCode || ''
                });
                setLoading(false);
            } catch (error) {
                console.error('Error fetching profile:', error);
                setLoading(false);
            }
        };

        if (authUser) {
            fetchProfile();
        }
    }, [authUser]);

    const handleChange = (e) => {
        setProfile({ ...profile, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const configHeaders = {
                headers: { Authorization: `Bearer ${authUser.token}` },
            };
            const { data } = await axios.put(`${config.API_URL}/users/profile`, profile, configHeaders);

            setMessage('Profile updated successfully!');
            setIsEditing(false);

            // Update local storage and context if critical data changed (like name)
            const updatedUser = { ...authUser, ...data, token: authUser.token };
            localStorage.setItem('userInfo', JSON.stringify(updatedUser));
            // We might need a way to reload auth context, but for now this persists data

            setTimeout(() => setMessage(''), 3000);
        } catch (error) {
            console.error('Error updating profile:', error);
            setMessage('Failed to update profile');
        }
    };

    if (loading) return <div className="text-center mt-10">Loading Profile...</div>;

    return (
        <div className="max-w-4xl mx-auto">
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white shadow-xl rounded-2xl overflow-hidden"
            >
                <div className="h-48 bg-gradient-to-r from-purple-600 to-indigo-600"></div>
                <div className="px-8 pb-8">
                    <div className="relative flex justify-between items-end -mt-16 mb-6">
                        <div className="bg-white p-2 rounded-full shadow-lg">
                            <div className="h-32 w-32 bg-gray-200 rounded-full flex items-center justify-center text-4xl text-gray-500 font-bold overflow-hidden">
                                {profile.avatar ? <img src={profile.avatar} alt="Profile" className="h-full w-full object-cover" /> : profile.name.charAt(0)}
                            </div>
                        </div>
                        <button
                            onClick={() => setIsEditing(!isEditing)}
                            className="bg-indigo-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-indigo-700 transition"
                        >
                            {isEditing ? 'Cancel' : <><Edit2 size={18} /> Edit Profile</>}
                        </button>
                    </div>

                    {message && <div className="mb-4 p-3 bg-green-100 text-green-700 rounded-lg">{message}</div>}

                    <form onSubmit={handleSubmit}>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
                                    <div className="relative">
                                        <User className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                                        <input
                                            type="text"
                                            name="name"
                                            value={profile.name}
                                            onChange={handleChange}
                                            disabled={!isEditing}
                                            className={`pl-10 w-full p-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none ${!isEditing ? 'bg-gray-50' : 'bg-white'}`}
                                        />
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                                    <div className="relative">
                                        <Mail className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                                        <input
                                            type="email"
                                            name="email"
                                            value={profile.email}
                                            onChange={handleChange}
                                            disabled={!isEditing}
                                            className={`pl-10 w-full p-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none ${!isEditing ? 'bg-gray-50' : 'bg-white'}`}
                                        />
                                    </div>
                                </div>
                            </div>
                            <div className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Phone Number</label>
                                    <div className="relative">
                                        <Phone className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                                        <input
                                            type="text"
                                            name="phone"
                                            value={profile.phone}
                                            onChange={handleChange}
                                            disabled={!isEditing}
                                            placeholder="Enter phone number"
                                            className={`pl-10 w-full p-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none ${!isEditing ? 'bg-gray-50' : 'bg-white'}`}
                                        />
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Address</label>
                                    <div className="relative">
                                        <MapPin className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                                        <input
                                            type="text"
                                            name="address"
                                            value={profile.address}
                                            onChange={handleChange}
                                            disabled={!isEditing}
                                            placeholder="Enter address"
                                            className={`pl-10 w-full p-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none ${!isEditing ? 'bg-gray-50' : 'bg-white'}`}
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="mt-6">
                            <label className="block text-sm font-medium text-gray-700 mb-1">Bio</label>
                            <textarea
                                name="bio"
                                value={profile.bio}
                                onChange={handleChange}
                                disabled={!isEditing}
                                rows="4"
                                placeholder="Tell us about yourself..."
                                className={`w-full p-3 border rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none ${!isEditing ? 'bg-gray-50' : 'bg-white'}`}
                            ></textarea>
                        </div>

                        <div className="mt-6">
                            <label className="block text-sm font-medium text-gray-700 mb-1">Your Referral Code</label>
                            <div className="flex gap-2">
                                <div className="relative flex-1">
                                    <Tag className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                                    <input
                                        type="text"
                                        readOnly
                                        value={profile.referralCode || 'Not Available'}
                                        className="pl-10 w-full p-2 border rounded-lg bg-gray-50 text-gray-500 font-mono tracking-wider outline-none"
                                    />
                                </div>
                                <button
                                    type="button"
                                    onClick={() => {
                                        navigator.clipboard.writeText(profile.referralCode);
                                        setMessage('Referral code copied!');
                                        setTimeout(() => setMessage(''), 2000);
                                    }}
                                    className="px-4 py-2 bg-purple-100 text-purple-700 rounded-lg hover:bg-purple-200 transition font-medium flex items-center gap-2"
                                >
                                    <Copy size={18} /> Copy
                                </button>
                            </div>
                            <p className="text-xs text-gray-500 mt-1">Share this code with friends to earn bonus points!</p>
                        </div>

                        {isEditing && (
                            <div className="mt-6 flex justify-end">
                                <button
                                    type="submit"
                                    className="bg-green-600 text-white px-6 py-2 rounded-lg flex items-center gap-2 hover:bg-green-700 transition shadow-lg"
                                >
                                    <Save size={18} /> Save Changes
                                </button>
                            </div>
                        )}
                    </form>
                </div>
            </motion.div >
        </div >
    );
};

export default Profile;
