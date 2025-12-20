import React, { useState, useEffect } from 'react';
import axios from 'axios';
import config from '../config';
import { useAuth } from '../context/AuthContext';
import { Edit2, TrendingUp, TrendingDown, Minus, X } from 'lucide-react';
import UpdateFuelPrices from './UpdateFuelPrices';

const FuelPriceWidget = ({ isAdmin }) => {
    const { user } = useAuth();
    const [prices, setPrices] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);

    const fetchPrices = async () => {
        try {
            const { data } = await axios.get(`${config.API_URL}/prices`);
            // Mock trend data for demo since backend doesn't store history yet
            const enrichedData = data.map(p => ({
                ...p,
                trend: p.fuelType === 'Petrol' ? 'down' : p.fuelType === 'CNG' ? 'up' : 'neutral',
                trendVal: p.fuelType === 'Petrol' ? '-0.5%' : p.fuelType === 'CNG' ? '+1.2%' : '0.0%'
            }));
            setPrices(enrichedData);
            setLoading(false);
        } catch (error) {
            console.error(error);
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchPrices();
    }, []);

    // Refresh prices when modal closes (assuming update happened)
    const handleCloseModal = () => {
        setIsModalOpen(false);
        fetchPrices();
    };

    if (loading) return <div className="card animate-pulse h-64"></div>;

    return (
        <div className="card h-fit">
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h3 className="text-lg font-bold text-gray-900">Fuel Prices <span className="inline-block w-2 h-2 bg-green-500 rounded-full ml-1"></span></h3>
                    <p className="text-xs text-gray-500">Updated recently</p>
                </div>
                {isAdmin && (
                    <button
                        onClick={() => setIsModalOpen(true)}
                        className="p-2 bg-gray-100 rounded-full hover:bg-gray-200 transition"
                        title="Update Prices"
                    >
                        <Edit2 className="w-4 h-4 text-gray-600" />
                    </button>
                )}
            </div>

            <div className="space-y-4">
                {prices.map((price) => (
                    <div key={price.fuelType} className={`p-4 rounded-xl ${price.fuelType === 'Petrol' ? 'bg-red-50' : price.fuelType === 'Diesel' ? 'bg-slate-50' : 'bg-green-50'}`}>
                        <div className="flex justify-between items-start mb-2">
                            <span className={`font-semibold ${price.fuelType === 'Petrol' ? 'text-red-700' : price.fuelType === 'Diesel' ? 'text-slate-700' : 'text-green-700'}`}>{price.fuelType}</span>
                            <span className={`text-xs px-2 py-0.5 rounded-full flex items-center ${price.trend === 'down' ? 'bg-red-100 text-red-600' : price.trend === 'up' ? 'bg-green-100 text-green-600' : 'bg-gray-200 text-gray-600'}`}>
                                {price.trend === 'down' ? <TrendingDown className="w-3 h-3 mr-1" /> : price.trend === 'up' ? <TrendingUp className="w-3 h-3 mr-1" /> : <Minus className="w-3 h-3 mr-1" />}
                                {price.trendVal}
                            </span>
                        </div>

                        <div className="flex items-end justify-between">
                            <div className="flex items-baseline">
                                <span className="text-3xl font-bold text-gray-900">₹{price.price}</span>
                                <span className="text-sm text-gray-500 ml-1">/L</span>
                            </div>
                            {/* Mini Sparkline Mockup */}
                            <svg width="60" height="20" className={price.trend === 'up' ? "text-green-500 stroke-current text-opacity-50" : "text-red-500 stroke-current text-opacity-50"}>
                                <path d="M0 15 Q 10 18, 20 10 T 40 12 T 60 5" fill="none" strokeWidth="2" />
                            </svg>
                        </div>
                    </div>
                ))}
            </div>

            {/* Edit Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-sm animate-fade-in">
                    <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl relative overflow-hidden">
                        <button
                            onClick={handleCloseModal}
                            className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 z-10"
                        >
                            <X size={20} />
                        </button>
                        <div className="p-6">
                            <div className="mb-4">
                                <h3 className="text-xl font-bold text-gray-900">Update Fuel Prices</h3>
                                <p className="text-sm text-gray-500">Set the current market rates for fuel.</p>
                            </div>
                            {/* Reusing existing component but wrapping it nicely */}
                            <div className="#bg-gray-900 rounded-xl p-4">
                                <UpdateFuelPrices onUpdateSuccess={handleCloseModal} />
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default FuelPriceWidget;
