import { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import config from '../config';
import { PartyPopper } from 'lucide-react';
import { Link } from 'react-router-dom';

const PromotionsWidget = () => {
    const { user } = useAuth();
    const [latestPromo, setLatestPromo] = useState(null);

    useEffect(() => {
        const fetchLatest = async () => {
            try {
                const { data } = await axios.get(`${config.API_URL}/promotions`, {
                    headers: { Authorization: `Bearer ${user.token}` }
                });
                if (data.length > 0) {
                    setLatestPromo(data.find(p => p.isActive) || data[0]);
                }
            } catch (error) {
                console.error("Error fetching promo for widget", error);
            }
        };
        fetchLatest();
    }, [user.token]);

    return (
        <div className="card h-full flex flex-col">
            <div className="flex justify-between items-center mb-6">
                <h3 className="text-lg font-bold text-gray-900">Promotions</h3>
                <Link to="/admin/promotions" className="text-xs bg-blue-50 text-blue-600 px-3 py-1 rounded-full font-semibold hover:bg-blue-100 transition">+ Manage</Link>
            </div>

            {latestPromo ? (
                <div className="bg-orange-50 p-4 rounded-xl border border-orange-100 flex-1 flex flex-col justify-center">
                    <div className="flex gap-3 mb-2">
                        <div className="w-10 h-10 rounded-lg bg-orange-100 flex items-center justify-center text-orange-500 shrink-0">
                            <PartyPopper size={20} />
                        </div>
                        <div className="overflow-hidden">
                            <h4 className="font-bold text-gray-800 text-sm truncate">{latestPromo.title}</h4>
                            <p className="text-xs text-gray-500 truncate">{latestPromo.code}</p>
                        </div>
                    </div>

                    <div className="mt-3">
                        <div className="w-full bg-gray-200 rounded-full h-1.5 mb-2">
                            <div className="bg-orange-500 h-1.5 rounded-full" style={{ width: '45%' }}></div>
                        </div>
                        <p className="text-xs text-gray-500 text-center">Active Campaign</p>
                    </div>
                </div>
            ) : (
                <div className="flex-1 flex flex-col items-center justify-center text-center text-gray-400">
                    <PartyPopper className="w-8 h-8 mb-2 opacity-50" />
                    <p className="text-sm">No active promotions</p>
                </div>
            )}
        </div>
    );
};

export default PromotionsWidget;
