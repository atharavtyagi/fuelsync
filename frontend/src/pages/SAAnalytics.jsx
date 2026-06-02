import { useState, useEffect } from 'react';
import { BarChart3, TrendingUp, Users, Building2, IndianRupee, Loader2 } from 'lucide-react';
import { getPlatformStats, getAllPumps } from '../api/superAdmin';

const Bar = ({ value, max, color = 'bg-orange-500', height = 'h-2' }) => (
    <div className={`w-full bg-slate-800 rounded-full ${height}`}>
        <div className={`${height} rounded-full ${color} transition-all duration-700`} style={{ width: `${Math.min(100, (value / (max || 1)) * 100)}%` }} />
    </div>
);

export default function SAAnalytics() {
    const [stats, setStats]   = useState(null);
    const [pumps, setPumps]   = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const load = async () => {
            try {
                const [s, p] = await Promise.all([getPlatformStats(), getAllPumps({})]);
                setStats(s.data);
                setPumps(p.data.pumps || []);
            } catch (e) { console.error(e); }
            finally { setLoading(false); }
        };
        load();
    }, []);

    if (loading) return <div className="min-h-screen bg-slate-950 flex items-center justify-center"><Loader2 className="w-8 h-8 text-orange-500 animate-spin" /></div>;

    const topByCustomers = [...pumps].sort((a, b) => (b.stats?.customers || 0) - (a.stats?.customers || 0)).slice(0, 5);
    const topByRevenue   = [...pumps].sort((a, b) => (b.stats?.revenue || 0) - (a.stats?.revenue || 0)).slice(0, 5);
    const maxCustomers   = topByCustomers[0]?.stats?.customers || 1;
    const maxRevenue     = topByRevenue[0]?.stats?.revenue || 1;

    const planDist = stats?.planDistribution || [];
    const totalPumps = stats?.overview?.totalPumps || 1;

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-xl sm:text-2xl font-bold text-white">Platform Analytics</h1>
                <p className="text-slate-400 text-xs sm:text-sm mt-1">Aggregated data across all pumps and users</p>
            </div>

            {/* Top KPIs */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                    { label: 'Total Pumps', value: stats?.overview?.totalPumps, icon: Building2, color: 'bg-orange-500' },
                    { label: 'Total Users', value: stats?.overview?.totalUsers, icon: Users, color: 'bg-blue-500' },
                    { label: 'Total Customers', value: stats?.overview?.totalCustomers, icon: Users, color: 'bg-indigo-500' },
                    { label: 'Total Revenue', value: `₹${(stats?.overview?.totalRevenue || 0).toLocaleString('en-IN')}`, icon: IndianRupee, color: 'bg-emerald-500' },
                ].map(k => (
                    <div key={k.label} className="bg-slate-900 border border-slate-800 rounded-2xl p-3 sm:p-4 lg:p-5 min-w-0">
                        <div className={`w-8 h-8 sm:w-10 sm:h-10 rounded-xl ${k.color} flex items-center justify-center mb-2.5 sm:mb-3 flex-shrink-0`}>
                            <k.icon className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
                        </div>
                        <p className="text-lg sm:text-xl lg:text-2xl font-bold text-white truncate" title={k.value}>{k.value}</p>
                        <p className="text-slate-400 text-[10px] sm:text-xs mt-1 truncate">{k.label}</p>
                    </div>
                ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-6">
                {/* Plan distribution */}
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
                    <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
                        <BarChart3 className="w-4 h-4 text-orange-400" /> Plan Distribution
                    </h3>
                    <div className="space-y-4">
                        {planDist.map(p => (
                            <div key={p._id}>
                                <div className="flex justify-between text-sm mb-1.5">
                                    <span className="text-slate-300">{p._id}</span>
                                    <span className="text-white font-bold">{p.count} <span className="text-slate-500 font-normal text-xs">({Math.round(p.count / totalPumps * 100)}%)</span></span>
                                </div>
                                <Bar value={p.count} max={totalPumps}
                                    color={p._id === 'Enterprise' ? 'bg-orange-400' : p._id === 'Standard' ? 'bg-blue-400' : 'bg-slate-500'} />
                            </div>
                        ))}
                    </div>
                </div>

                {/* Top pumps by customers */}
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
                    <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
                        <Users className="w-4 h-4 text-blue-400" /> Top by Customers
                    </h3>
                    <div className="space-y-4">
                        {topByCustomers.map((pump, i) => (
                            <div key={pump._id}>
                                <div className="flex justify-between text-sm mb-1.5">
                                    <span className="text-slate-300 flex items-center gap-2">
                                        <span className={`text-xs font-bold ${i === 0 ? 'text-yellow-400' : 'text-slate-600'}`}>{i + 1}.</span>
                                        {pump.name}
                                    </span>
                                    <span className="text-white font-bold">{pump.stats?.customers || 0}</span>
                                </div>
                                <Bar value={pump.stats?.customers || 0} max={maxCustomers} color="bg-blue-400" />
                            </div>
                        ))}
                    </div>
                </div>

                {/* Top pumps by revenue */}
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
                    <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
                        <TrendingUp className="w-4 h-4 text-emerald-400" /> Top by Revenue
                    </h3>
                    <div className="space-y-4">
                        {topByRevenue.map((pump, i) => (
                            <div key={pump._id}>
                                <div className="flex justify-between text-sm mb-1.5">
                                    <span className="text-slate-300 flex items-center gap-2">
                                        <span className={`text-xs font-bold ${i === 0 ? 'text-yellow-400' : 'text-slate-600'}`}>{i + 1}.</span>
                                        {pump.name}
                                    </span>
                                    <span className="text-white font-bold text-xs">₹{(pump.stats?.revenue || 0).toLocaleString('en-IN')}</span>
                                </div>
                                <Bar value={pump.stats?.revenue || 0} max={maxRevenue} color="bg-emerald-400" />
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Status breakdown */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-5">
                <h3 className="text-white font-semibold mb-4 text-sm sm:text-base">Pump Status Breakdown</h3>
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                    {[
                        { label: 'Active', value: stats?.overview?.activePumps, color: 'text-emerald-400', bg: 'bg-emerald-500/10 border-emerald-500/20' },
                        { label: 'Trial', value: stats?.overview?.trialPumps, color: 'text-yellow-400', bg: 'bg-yellow-500/10 border-yellow-500/20' },
                        { label: 'Suspended', value: stats?.overview?.suspendedPumps, color: 'text-red-400', bg: 'bg-red-500/10 border-red-500/20' },
                        { label: 'Total', value: stats?.overview?.totalPumps, color: 'text-orange-400', bg: 'bg-orange-500/10 border-orange-500/20' },
                    ].map(s => (
                        <div key={s.label} className={`p-3 sm:p-4 rounded-xl border ${s.bg} min-w-0`}>
                            <p className={`text-xl sm:text-2xl lg:text-3xl font-bold ${s.color} truncate`}>{s.value || 0}</p>
                            <p className="text-slate-400 text-xs sm:text-sm mt-1 truncate">{s.label}</p>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
