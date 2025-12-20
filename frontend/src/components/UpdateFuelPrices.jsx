import React, { useState } from 'react';
import axios from 'axios';
import config from '../config';
import { useAuth } from '../context/AuthContext';
import { motion } from 'framer-motion';

const UpdateFuelPrices = ({ onUpdateSuccess }) => {
    const { user } = useAuth();
    const [prices, setPrices] = useState({ fuelType: 'Petrol', price: '' });
    const [message, setMessage] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const configHeaders = {
                headers: { Authorization: `Bearer ${user.token}` },
            };
            await axios.post(`${config.API_URL}/prices`, prices, configHeaders);
            setMessage(`Updated ${prices.fuelType} price to ₹${prices.price}`);
            setPrices({ ...prices, price: '' });
            setTimeout(() => {
                setMessage('');
                if (onUpdateSuccess) onUpdateSuccess();
            }, 1000);
        } catch (error) {
            console.error('Error updating price:', error);
            setMessage(error.response?.data?.message || 'Failed to update price');
        }
    };

    return (
        <div className="glass-card">
            <h3 className="text-lg font-semibold text-white mb-4">Update Fuel Prices</h3>
            {message && <p className="mb-2 text-green-300 text-sm">{message}</p>}
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                <select
                    className="input-field text-black"
                    value={prices.fuelType}
                    onChange={(e) => setPrices({ ...prices, fuelType: e.target.value })}
                >
                    <option value="Petrol">Petrol</option>
                    <option value="Diesel">Diesel</option>
                    <option value="CNG">CNG</option>
                </select>
                <input
                    type="number"
                    placeholder="New Price"
                    className="input-field"
                    value={prices.price}
                    onChange={(e) => setPrices({ ...prices, price: e.target.value })}
                    required
                />
                <button type="submit" className="btn-primary w-full">Update Price</button>
            </form>
        </div>
    );
};

export default UpdateFuelPrices;
