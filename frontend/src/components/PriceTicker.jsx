import React, { useState, useEffect } from 'react';
import axios from 'axios';
import config from '../config';
import { motion } from 'framer-motion';

const PriceTicker = () => {
    const [prices, setPrices] = useState({ Petrol: 0, Diesel: 0, CNG: 0 });

    useEffect(() => {
        const fetchPrices = async () => {
            try {
                const { data } = await axios.get(`${config.API_URL}/prices`);
                setPrices(data);
            } catch (error) {
                console.error('Error fetching prices:', error);
            }
        };

        fetchPrices();
        const interval = setInterval(fetchPrices, 60000); // Update every minute
        return () => clearInterval(interval);
    }, []);

    return (
        <div className="w-full flex justify-around items-center py-4">
            {['Petrol', 'Diesel', 'CNG'].map((type, index) => (
                <motion.div
                    key={type}
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.2 }}
                    className="glass px-6 py-3 flex flex-col items-center min-w-[120px]"
                >
                    <span className="text-white/70 text-sm font-semibold uppercase">{type}</span>
                    <span className="text-2xl font-bold text-white">₹{prices[type]}</span>
                </motion.div>
            ))}
        </div>
    );
};

export default PriceTicker;
