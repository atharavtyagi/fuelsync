import { MoreHorizontal } from 'lucide-react';
import { Link } from 'react-router-dom';

const LoyalCustomers = ({ customers = [] }) => {
    return (
        <div className="card">
            <div className="flex justify-between items-center mb-6">
                <h3 className="text-lg font-bold text-gray-900">Loyal Customers</h3>
                <Link to="/admin/customers"><button className="hover:bg-gray-100 p-1 rounded"><MoreHorizontal className="text-gray-400" /></button></Link>
            </div>

            <div className="space-y-6">
                <div className="space-y-6">
                    {customers.length > 0 ? customers.map((c, i) => {
                        // Calculate width relative to highest points (or fixed max like 10000)
                        const maxPoints = Math.max(...customers.map(cust => cust.points), 1000);
                        const widthPercent = `${Math.min((c.points / maxPoints) * 100, 100)}%`;

                        return (
                            <div key={i} className="flex items-center gap-4">
                                <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center text-sm font-bold text-gray-600 uppercase">
                                    {c.name.substring(0, 2)}
                                </div>
                                <div className="flex-1">
                                    <div className="flex justify-between mb-1">
                                        <span className="text-sm font-semibold text-gray-800">{c.name}</span>
                                        <span className="text-sm font-bold text-gray-900">{c.points.toLocaleString()} pts</span>
                                    </div>
                                    <div className="w-full bg-gray-100 rounded-full h-1.5">
                                        <div className="bg-blue-500 h-1.5 rounded-full" style={{ width: widthPercent }}></div>
                                    </div>
                                </div>
                            </div>
                        )
                    }) : <p className="text-center text-gray-500 text-sm py-4">No data available yet.</p>}
                </div>
            </div>
        </div>
    );
};

export default LoyalCustomers;
