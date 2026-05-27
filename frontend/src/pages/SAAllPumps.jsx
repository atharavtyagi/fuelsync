import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Building2, Search, CheckCircle, XCircle, Clock, Loader2, Crown, UserCheck, TrendingUp } from 'lucide-react';
import { getAllPumps, suspendPump, activatePump, updateSubscription } from '../api/superAdmin';

const planColors = {
    Starter: 'bg-slate-700 text-slate-300',
    Standard: 'bg-blue-500/20 text-blue-400',
    Enterprise: 'bg-orange-500/20 text-orange-400',
};
const statusConfig = {
    active:    { color: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30', icon: CheckCircle, label: 'Active' },
    trial:     { color: 'bg-yellow-500/10 text-yellow-400 border-yellow-500/30',   icon: Clock,       label: 'Trial' },
    suspended: { color: 'bg-red-500/10 text-red-400 border-red-500/30',            icon: XCircle,     label: 'Suspended' },
};

const MiniBar = ({ value, max, color }) => (
    <div className="w-full bg-slate-800 rounded-full h-1.5 mt-1">
        <div className={`h-1.5 rounded-full ${color}`} style={{ width: `${Math.min(100, (value / (max || 1)) * 100)}%` }} />
    </div>
);

export default function SAAllPumps() {
    const [pumps, setPumps]           = useState([]);
    const [loading, setLoading]       = useState(true);
    const [search, setSearch]         = useState('');
    const [statusFilter, setStatusFilter] = useState('');
    const [planFilter, setPlanFilter] = useState('');
    const [actionLoading, setActionLoading] = useState(null);
    const [subscriptionModal, setSubscriptionModal] = useState(null);
    const [newPlan, setNewPlan]       = useState('');

    const fetchPumps = async () => {
        setLoading(true);
        try {
            const { data } = await getAllPumps({ search, status: statusFilter });
            setPumps(data.pumps || []);
        } catch (e) { console.error(e); }
        finally { setLoading(false); }
    };

    useEffect(() => { fetchPumps(); }, [search, statusFilter]);

    const filtered = pumps.filter(p => !planFilter || p.subscriptionPlan === planFilter);
    const maxRevenue = Math.max(...pumps.map(p => p.stats?.revenue || 0), 1);

    const handleSuspend = async (id) => {
        if (!window.confirm('Suspend this pump?')) return;
        setActionLoading(id + '-s');
        try { await suspendPump(id); fetchPumps(); } catch (e) { console.error(e); }
        finally { setActionLoading(null); }
    };
    const handleActivate = async (id) => {
        setActionLoading(id + '-a');
        try { await activatePump(id); fetchPumps(); } catch (e) { console.error(e); }
        finally { setActionLoading(null); }
    };
    const handleUpdateSub = async () => {
        setActionLoading(subscriptionModal._id + '-sub');
        try { await updateSubscription(subscriptionModal._id, { subscriptionPlan: newPlan }); setSubscriptionModal(null); fetchPumps(); }
        catch (e) { console.error(e); } finally { setActionLoading(null); }
    };

    return (
        <div className="min-h-screen bg-slate-950 p-6">
            <div className="mb-6">
                <h1 className="text-2xl font-bold text-white">All Pumps</h1>
                <p className="text-slate-400 text-sm mt-1">Manage all registered petrol pumps on the platform</p>
            </div>

            {/* Summary cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                {[
                    { label: 'Total', value: pumps.length, color: 'bg-orange-500' },
                    { label: 'Active', value: pumps.filter(p => p.subscriptionStatus === 'active').length, color: 'bg-emerald-500' },
                    { label: 'Trial', value: pumps.filter(p => p.subscriptionStatus === 'trial').length, color: 'bg-yellow-500' },
                    { label: 'Suspended', value: pumps.filter(p => p.subscriptionStatus === 'suspended').length, color: 'bg-red-500' },
                ].map(s => (
                    <div key={s.label} className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex items-center gap-4">
                        <div className={`w-10 h-10 rounded-xl ${s.color} flex items-center justify-center`}>
                            <Building2 className="w-5 h-5 text-white" />
                        </div>
                        <div>
                            <p className="text-2xl font-bold text-white">{s.value}</p>
                            <p className="text-slate-400 text-xs">{s.label}</p>
                        </div>
                    </div>
                ))}
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
                {/* Filters */}
                <div className="p-5 border-b border-slate-800 flex flex-wrap gap-3 items-center justify-between">
                    <h2 className="text-white font-semibold">Pumps ({filtered.length})</h2>
                    <div className="flex flex-wrap gap-3">
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search pumps..."
                                className="bg-slate-800 border border-slate-700 text-white placeholder-slate-500 rounded-xl pl-10 pr-4 py-2 text-sm focus:outline-none focus:border-orange-500 w-52" />
                        </div>
                        <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)}
                            className="bg-slate-800 border border-slate-700 text-slate-300 rounded-xl px-3 py-2 text-sm focus:outline-none">
                            <option value="">All Status</option>
                            <option value="active">Active</option>
                            <option value="trial">Trial</option>
                            <option value="suspended">Suspended</option>
                        </select>
                        <select value={planFilter} onChange={e => setPlanFilter(e.target.value)}
                            className="bg-slate-800 border border-slate-700 text-slate-300 rounded-xl px-3 py-2 text-sm focus:outline-none">
                            <option value="">All Plans</option>
                            <option value="Starter">Starter</option>
                            <option value="Standard">Standard</option>
                            <option value="Enterprise">Enterprise</option>
                        </select>
                    </div>
                </div>

                {loading ? (
                    <div className="p-16 flex justify-center"><Loader2 className="w-8 h-8 text-orange-500 animate-spin" /></div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead>
                                <tr className="border-b border-slate-800">
                                    {['PUMP', 'OIL COMPANY', 'PLAN', 'STATUS', 'CUSTOMERS', 'REVENUE', 'JOINED', 'ACTIONS'].map(h => (
                                        <th key={h} className="text-left text-xs font-semibold text-slate-400 px-5 py-3">{h}</th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {filtered.map(pump => {
                                    const sc = statusConfig[pump.subscriptionStatus] || statusConfig.active;
                                    const SI = sc.icon;
                                    return (
                                        <tr key={pump._id} className="border-b border-slate-800/50 hover:bg-slate-800/30 transition-colors">
                                            <td className="px-5 py-4">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-9 h-9 rounded-xl flex items-center justify-center text-white text-sm font-bold flex-shrink-0"
                                                        style={{ backgroundColor: pump.themeColor || '#f97316' }}>
                                                        {pump.name.charAt(0)}
                                                    </div>
                                                    <div>
                                                        <p className="text-white font-medium text-sm">{pump.name}</p>
                                                        <p className="text-slate-500 text-xs">/join/{pump.slug}</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-5 py-4 text-slate-400 text-sm">{pump.companyName || '—'}</td>
                                            <td className="px-5 py-4">
                                                <span className={`text-xs px-2.5 py-1 rounded-md font-semibold ${planColors[pump.subscriptionPlan] || 'bg-slate-700 text-slate-300'}`}>
                                                    {pump.subscriptionPlan}
                                                </span>
                                            </td>
                                            <td className="px-5 py-4">
                                                <span className={`inline-flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full border font-medium ${sc.color}`}>
                                                    <SI className="w-3 h-3" />{sc.label}
                                                </span>
                                            </td>
                                            <td className="px-5 py-4 text-white text-sm font-semibold">{pump.stats?.customers || 0}</td>
                                            <td className="px-5 py-4">
                                                <p className="text-white text-sm font-semibold">₹{(pump.stats?.revenue || 0).toLocaleString('en-IN')}</p>
                                                <MiniBar value={pump.stats?.revenue || 0} max={maxRevenue} color="bg-emerald-500" />
                                            </td>
                                            <td className="px-5 py-4 text-slate-400 text-xs">
                                                {pump.createdAt ? new Date(pump.createdAt).toLocaleDateString('en-IN') : '—'}
                                            </td>
                                            <td className="px-5 py-4">
                                                <div className="flex gap-2">
                                                    {pump.subscriptionStatus === 'suspended' ? (
                                                        <button onClick={() => handleActivate(pump._id)} disabled={actionLoading === pump._id + '-a'}
                                                            className="px-3 py-1.5 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 rounded-lg text-xs font-medium transition-colors flex items-center gap-1">
                                                            {actionLoading === pump._id + '-a' ? <Loader2 className="w-3 h-3 animate-spin" /> : <CheckCircle className="w-3 h-3" />}
                                                            Activate
                                                        </button>
                                                    ) : (
                                                        <button onClick={() => handleSuspend(pump._id)} disabled={actionLoading === pump._id + '-s'}
                                                            className="px-3 py-1.5 bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/30 rounded-lg text-xs font-medium transition-colors flex items-center gap-1">
                                                            {actionLoading === pump._id + '-s' ? <Loader2 className="w-3 h-3 animate-spin" /> : <XCircle className="w-3 h-3" />}
                                                            Suspend
                                                        </button>
                                                    )}
                                                    <button onClick={() => { setSubscriptionModal(pump); setNewPlan(pump.subscriptionPlan); }}
                                                        className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 rounded-lg text-xs font-medium transition-colors flex items-center gap-1">
                                                        <Crown className="w-3 h-3" /> Plan
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* Plan modal */}
            {subscriptionModal && (
                <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                    <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
                        className="bg-slate-900 border border-slate-700 rounded-2xl p-6 w-full max-w-sm shadow-2xl">
                        <h3 className="text-white font-semibold text-lg mb-1">Update Plan</h3>
                        <p className="text-slate-400 text-sm mb-4">{subscriptionModal.name}</p>
                        <div className="space-y-2 mb-4">
                            {['Starter', 'Standard', 'Enterprise'].map(plan => (
                                <button key={plan} onClick={() => setNewPlan(plan)}
                                    className={`w-full flex justify-between px-4 py-3 rounded-xl border transition-all ${newPlan === plan ? 'border-orange-500 bg-orange-500/10 text-orange-400' : 'border-slate-700 text-slate-300 hover:border-slate-600'}`}>
                                    <span className="font-medium">{plan}</span>
                                    {newPlan === plan && <CheckCircle className="w-4 h-4" />}
                                </button>
                            ))}
                        </div>
                        <div className="flex gap-3">
                            <button onClick={() => setSubscriptionModal(null)} className="flex-1 py-2.5 bg-slate-800 text-white rounded-xl text-sm">Cancel</button>
                            <button onClick={handleUpdateSub} disabled={!!actionLoading}
                                className="flex-1 py-2.5 bg-orange-500 hover:bg-orange-600 text-white rounded-xl text-sm disabled:opacity-50 flex items-center justify-center gap-2">
                                {actionLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Update'}
                            </button>
                        </div>
                    </motion.div>
                </div>
            )}
        </div>
    );
}
