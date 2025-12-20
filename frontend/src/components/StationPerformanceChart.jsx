import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';



const StationPerformanceChart = ({ data }) => {
    // Fallback data if none provided
    const chartData = data || [
        { name: 'Mon', sales: 0, goal: 0 },
    ];
    return (
        <div className="card h-full">
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h3 className="text-lg font-bold text-gray-900">Station Performance Overview</h3>
                    <p className="text-sm text-gray-500">Weekly fuel sales volume across all stations</p>
                </div>
                <div className="flex items-center space-x-2 text-sm">
                    <span className="flex items-center text-gray-600"><span className="w-2 h-2 rounded-full bg-blue-500 mr-2"></span>Sales</span>
                    <select className="bg-gray-100 border-none rounded-md text-xs py-1 px-2 focus:ring-0">
                        <option>This Week</option>
                    </select>
                </div>
            </div>

            <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData}>
                        <XAxis
                            dataKey="name"
                            axisLine={false}
                            tickLine={false}
                            tick={{ fill: '#9CA3AF', fontSize: 12 }}
                            dy={10}
                        />
                        <YAxis
                            axisLine={false}
                            tickLine={false}
                            tick={{ fill: '#9CA3AF', fontSize: 12 }}
                            tickFormatter={(value) => `₹${value}`}
                        />
                        <Tooltip
                            cursor={{ fill: 'rgba(59, 130, 246, 0.1)' }}
                            contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)' }}
                            formatter={(value) => [`₹${value}`, 'Total Sales']}
                        />
                        <Bar dataKey="sales" radius={[4, 4, 0, 0]}>
                            {chartData.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={'#3b82f6'} />
                            ))}
                        </Bar>
                    </BarChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
};

export default StationPerformanceChart;
