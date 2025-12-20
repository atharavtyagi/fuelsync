import { AreaChart, Area, XAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { Plus } from 'lucide-react';

const data = [
    { name: 'Jun 15', value: 30 },
    { name: 'Jun 22', value: 45 },
    { name: 'Jun 29', value: 35 },
    { name: 'Jul 05', value: 55 },
    { name: 'Jul 12', value: 48 },
];

const FuelEfficiencyChart = ({ onLogFillUp }) => {
    return (
        <div className="card h-full">
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                        <span className="p-1 bg-blue-100 rounded-full"><div className="w-3 h-3 bg-blue-600 rounded-full"></div></span>
                        Fuel Efficiency Tracker
                    </h3>
                    <p className="text-sm text-gray-500">Track your mileage and spending trends.</p>
                </div>
                <button
                    onClick={onLogFillUp}
                    className="flex items-center gap-2 bg-blue-50 text-blue-600 px-4 py-2 rounded-lg font-medium hover:bg-blue-100 transition"
                >
                    <Plus size={16} /> Log Fill-up
                </button>
            </div>

            <div className="grid grid-cols-3 gap-4 mb-6">
                <div className="p-4 bg-gray-50 rounded-xl">
                    <p className="text-xs text-gray-500 uppercase font-semibold">Avg. Mileage</p>
                    <h4 className="text-2xl font-bold text-gray-900">14.2 <span className="text-sm font-normal text-gray-500">km/L</span></h4>
                    <span className="text-xs text-green-600 bg-green-100 px-2 py-0.5 rounded-full mt-1 inline-block">+0.4 km/L</span>
                </div>
                <div className="p-4 bg-gray-50 rounded-xl">
                    <p className="text-xs text-gray-500 uppercase font-semibold">Total Spent (Jul)</p>
                    <h4 className="text-2xl font-bold text-gray-900">₹4,250</h4>
                </div>
                <div className="p-4 bg-gray-50 rounded-xl">
                    <p className="text-xs text-gray-500 uppercase font-semibold">Fuel Consumed</p>
                    <h4 className="text-2xl font-bold text-gray-900">42.5 <span className="text-sm font-normal text-gray-500">L</span></h4>
                </div>
            </div>

            <div className="h-48 w-full border border-dashed border-gray-200 rounded-xl p-2 relative overflow-hidden bg-gray-50/50">
                {/* Decorative Grid Lines Mock */}
                <div className="absolute inset-0 grid grid-cols-12 gap-0 pointer-events-none opacity-10">
                    {[...Array(12)].map((_, i) => <div key={i} className="border-r border-gray-400 h-full"></div>)}
                </div>
                {/* Simple Chart */}
                <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={data}>
                        <defs>
                            <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                                <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                            </linearGradient>
                        </defs>
                        <Tooltip />
                        <Area type="monotone" dataKey="value" stroke="#3b82f6" strokeWidth={3} fillOpacity={1} fill="url(#colorValue)" />
                    </AreaChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
};

export default FuelEfficiencyChart;
