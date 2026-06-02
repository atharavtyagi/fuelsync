import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Building2, Search, CheckCircle, XCircle, Clock, Loader2, Crown, UserCheck, TrendingUp, Eye, Mail, Phone, MapPin, Shield, FileText, Fuel, X } from 'lucide-react';
import { getAllPumps, suspendPump, activatePump, updateSubscription, getPumpById } from '../api/superAdmin';

const planColors = {
    Starter: 'bg-slate-700 text-slate-300',
    Standard: 'bg-blue-500/20 text-blue-400',
    Enterprise: 'bg-orange-500/20 text-orange-400',
};
const statusConfig = {
    active:    { color: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30', icon: CheckCircle, label: 'Active' },
    trial:     { color: 'bg-yellow-500/10 text-yellow-400 border-yellow-500/30',   icon: Clock,       label: 'Trial' },
    pending:   { color: 'bg-indigo-500/10 text-indigo-400 border-indigo-500/30',   icon: Clock,       label: 'Pending' },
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
    const [detailsModal, setDetailsModal] = useState(null);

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
        try {
            await suspendPump(id);
            fetchPumps();
            if (detailsModal && detailsModal.pump._id === id) {
                const { data } = await getPumpById(id);
                setDetailsModal(data);
            }
        } catch (e) { console.error(e); }
        finally { setActionLoading(null); }
    };
    const handleActivate = async (id) => {
        setActionLoading(id + '-a');
        try {
            await activatePump(id);
            fetchPumps();
            if (detailsModal && detailsModal.pump._id === id) {
                const { data } = await getPumpById(id);
                setDetailsModal(data);
            }
        } catch (e) { console.error(e); }
        finally { setActionLoading(null); }
    };
    const handleApprove = async (id) => {
        setActionLoading(id + '-approve');
        try {
            const sevenDaysFromNow = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
            await updateSubscription(id, {
                subscriptionStatus: 'trial',
                trialEndDate: sevenDaysFromNow
            });
            fetchPumps();
            if (detailsModal && detailsModal.pump._id === id) {
                const { data } = await getPumpById(id);
                setDetailsModal(data);
            }
        } catch (e) {
            console.error('Error approving pump:', e);
        } finally {
            setActionLoading(null);
        }
    };
    const handleUpdateSub = async () => {
        setActionLoading(subscriptionModal._id + '-sub');
        try {
            await updateSubscription(subscriptionModal._id, { subscriptionPlan: newPlan });
            setSubscriptionModal(null);
            fetchPumps();
        }
        catch (e) { console.error(e); } finally { setActionLoading(null); }
    };

    const handleViewDetails = async (id) => {
        setActionLoading(id + '-view');
        try {
            const { data } = await getPumpById(id);
            setDetailsModal(data);
        } catch (e) {
            console.error('Failed to fetch pump details:', e);
        } finally {
            setActionLoading(null);
        }
    };

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-xl sm:text-2xl font-bold text-white">All Pumps</h1>
                <p className="text-slate-400 text-xs sm:text-sm mt-1">Manage all registered petrol pumps on the platform</p>
            </div>

            {/* Summary cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                    { label: 'Total', value: pumps.length, color: 'bg-orange-500' },
                    { label: 'Active', value: pumps.filter(p => p.subscriptionStatus === 'active').length, color: 'bg-emerald-500' },
                    { label: 'Trial', value: pumps.filter(p => p.subscriptionStatus === 'trial').length, color: 'bg-yellow-500' },
                    { label: 'Suspended', value: pumps.filter(p => p.subscriptionStatus === 'suspended').length, color: 'bg-red-500' },
                ].map(s => (
                    <div key={s.label} className="bg-slate-900 border border-slate-800 rounded-2xl p-3 sm:p-4 flex items-center gap-3 sm:gap-4 min-w-0">
                        <div className={`w-8 h-8 sm:w-10 sm:h-10 rounded-xl ${s.color} flex items-center justify-center flex-shrink-0`}>
                            <Building2 className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
                        </div>
                        <div className="min-w-0">
                            <p className="text-lg sm:text-2xl font-bold text-white truncate">{s.value}</p>
                            <p className="text-slate-400 text-[10px] sm:text-xs truncate">{s.label}</p>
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
                                                    <button onClick={() => handleViewDetails(pump._id)}
                                                        disabled={!!actionLoading}
                                                        className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 rounded-lg text-xs font-medium transition-colors flex items-center gap-1 disabled:opacity-50">
                                                        {actionLoading === pump._id + '-view' ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Eye className="w-3.5 h-3.5" />}
                                                        View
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

            {/* Detailed Pump Info Modal */}
            {detailsModal && (
                <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                    <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
                        className="bg-slate-900 border border-slate-700 rounded-3xl p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl space-y-6 animate-in fade-in zoom-in-95 duration-200">
                        
                        {/* Header */}
                        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                            <div className="flex items-center gap-3">
                                <div className="w-12 h-12 rounded-2xl flex items-center justify-center text-white text-lg font-bold"
                                    style={{ backgroundColor: detailsModal.pump.themeColor || '#f97316' }}>
                                    {detailsModal.pump.name.charAt(0)}
                                </div>
                                <div>
                                    <h3 className="text-white font-bold text-xl">{detailsModal.pump.name}</h3>
                                    <p className="text-slate-400 text-xs mt-0.5">/join/{detailsModal.pump.slug}</p>
                                </div>
                            </div>
                            <button onClick={() => setDetailsModal(null)} className="p-1.5 rounded-xl hover:bg-slate-800 text-slate-400 hover:text-white transition-colors">
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        {/* Two columns layout */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            
                            {/* Column 1: Pump & Owner Contact */}
                            <div className="space-y-4">
                                <h4 className="text-orange-400 font-semibold text-xs uppercase tracking-wider">Owner & Business Contact</h4>
                                <div className="bg-slate-800/40 border border-slate-800 rounded-2xl p-4 space-y-3">
                                    <div className="flex items-start gap-2.5">
                                        <UserCheck className="w-4 h-4 text-slate-500 mt-0.5" />
                                        <div>
                                            <p className="text-slate-400 text-xs">Owner Name</p>
                                            <p className="text-white text-sm font-medium">{detailsModal.owner?.name || detailsModal.pump.ownerName || '—'}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-start gap-2.5">
                                        <Mail className="w-4 h-4 text-slate-500 mt-0.5" />
                                        <div>
                                            <p className="text-slate-400 text-xs">Business Email</p>
                                            <p className="text-white text-sm font-medium break-all">{detailsModal.owner?.email || detailsModal.pump.businessEmail || '—'}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-start gap-2.5">
                                        <Phone className="w-4 h-4 text-slate-500 mt-0.5" />
                                        <div>
                                            <p className="text-slate-400 text-xs">Contact Phone</p>
                                            <p className="text-white text-sm font-medium">{detailsModal.pump.phone || '—'}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-start gap-2.5">
                                        <MapPin className="w-4 h-4 text-slate-500 mt-0.5" />
                                        <div>
                                            <p className="text-slate-400 text-xs">Address</p>
                                            <p className="text-white text-sm font-medium leading-relaxed">
                                                {detailsModal.pump.address || '—'}
                                                {detailsModal.pump.state ? `, ${detailsModal.pump.state}` : ''}
                                                {detailsModal.pump.pincode ? ` - ${detailsModal.pump.pincode}` : ''}
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                <h4 className="text-orange-400 font-semibold text-xs uppercase tracking-wider pt-2">Subscription Info</h4>
                                <div className="bg-slate-800/40 border border-slate-800 rounded-2xl p-4 space-y-3">
                                    <div className="flex justify-between items-center text-sm">
                                        <span className="text-slate-400">Plan</span>
                                        <span className={`text-xs px-2.5 py-0.5 rounded-md font-semibold ${planColors[detailsModal.pump.subscriptionPlan] || 'bg-slate-700 text-slate-300'}`}>
                                            {detailsModal.pump.subscriptionPlan}
                                        </span>
                                    </div>
                                    <div className="flex justify-between items-center text-sm">
                                        <span className="text-slate-400">Status</span>
                                        <span className={`capitalize text-xs px-2.5 py-0.5 rounded-full border font-medium ${
                                            detailsModal.pump.subscriptionStatus === 'active'  ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30' :
                                            detailsModal.pump.subscriptionStatus === 'trial'   ? 'bg-yellow-500/10 text-yellow-400 border-yellow-500/30' :
                                            detailsModal.pump.subscriptionStatus === 'pending' ? 'bg-indigo-500/10 text-indigo-400 border-indigo-500/30' :
                                            'bg-red-500/10 text-red-400 border-red-500/30'
                                        }`}>
                                            {detailsModal.pump.subscriptionStatus}
                                        </span>
                                    </div>
                                    {detailsModal.pump.subscriptionStatus === 'trial' && detailsModal.pump.trialEndDate && (
                                        <div className="flex justify-between items-center text-xs">
                                            <span className="text-slate-400">Trial Ends</span>
                                            <span className="text-white font-mono">{new Date(detailsModal.pump.trialEndDate).toLocaleDateString('en-IN', { dateStyle: 'medium' })}</span>
                                        </div>
                                    )}
                                    {detailsModal.pump.subscriptionStatus === 'active' && detailsModal.pump.renewalDate && (
                                        <div className="flex justify-between items-center text-xs">
                                            <span className="text-slate-400">Renewal Date</span>
                                            <span className="text-white font-mono">{new Date(detailsModal.pump.renewalDate).toLocaleDateString('en-IN', { dateStyle: 'medium' })}</span>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Column 2: Business & Regulatory Details */}
                            <div className="space-y-4">
                                <h4 className="text-orange-400 font-semibold text-xs uppercase tracking-wider">Regulatory & Business</h4>
                                <div className="bg-slate-800/40 border border-slate-800 rounded-2xl p-4 space-y-3">
                                    <div className="flex justify-between text-sm">
                                        <span className="text-slate-400">GST Number</span>
                                        <span className="text-white font-mono uppercase">{detailsModal.pump.gstNumber || '—'}</span>
                                    </div>
                                    <div className="flex justify-between text-sm">
                                        <span className="text-slate-400">License Number</span>
                                        <span className="text-white font-mono">{detailsModal.pump.licenseNumber || '—'}</span>
                                    </div>
                                    <div className="flex justify-between text-sm">
                                        <span className="text-slate-400">Dealership Type</span>
                                        <span className="text-white font-medium">{detailsModal.pump.dealershipType || '—'}</span>
                                    </div>
                                    <div className="flex justify-between text-sm">
                                        <span className="text-slate-400">Company / Brand</span>
                                        <span className="text-white font-medium">{detailsModal.pump.companyName || '—'}</span>
                                    </div>
                                    <div className="flex justify-between text-sm">
                                        <span className="text-slate-400">Nozzle Count</span>
                                        <span className="text-white font-medium">{detailsModal.pump.numNozzles || '—'}</span>
                                    </div>
                                    <div className="flex justify-between text-sm">
                                        <span className="text-slate-400">Operating Hours</span>
                                        <span className="text-white text-xs">
                                            {detailsModal.pump.operatingHours?.is24Hours
                                                ? '24 Hours Open'
                                                : `${detailsModal.pump.operatingHours?.opening || '06:00'} - ${detailsModal.pump.operatingHours?.closing || '22:00'}`
                                            }
                                        </span>
                                    </div>
                                </div>

                                <h4 className="text-orange-400 font-semibold text-xs uppercase tracking-wider pt-2">Real-Time Stats</h4>
                                <div className="grid grid-cols-3 gap-2">
                                    <div className="bg-slate-800/40 border border-slate-800 rounded-xl p-3 text-center">
                                        <p className="text-white text-lg font-bold">{detailsModal.stats?.customers || 0}</p>
                                        <p className="text-slate-500 text-[10px] uppercase font-semibold">Customers</p>
                                    </div>
                                    <div className="bg-slate-800/40 border border-slate-800 rounded-xl p-3 text-center">
                                        <p className="text-white text-lg font-bold">{detailsModal.stats?.staff || 0}</p>
                                        <p className="text-slate-500 text-[10px] uppercase font-semibold">Staff</p>
                                    </div>
                                    <div className="bg-slate-800/40 border border-slate-800 rounded-xl p-3 text-center">
                                        <p className="text-white text-lg font-bold">{detailsModal.stats?.transactions || 0}</p>
                                        <p className="text-slate-500 text-[10px] uppercase font-semibold">Txns</p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Fuel types row */}
                        <div>
                            <h4 className="text-orange-400 font-semibold text-xs uppercase tracking-wider mb-2">Configured Fuel Types</h4>
                            <div className="flex flex-wrap gap-2">
                                {detailsModal.pump.fuelTypes && detailsModal.pump.fuelTypes.length > 0 ? (
                                    detailsModal.pump.fuelTypes.map(fuel => (
                                        <span key={fuel} className="flex items-center gap-1 text-xs px-2.5 py-1 bg-slate-800 border border-slate-700 text-slate-300 rounded-lg">
                                            <Fuel className="w-3.5 h-3.5 text-orange-500" />
                                            {fuel}
                                        </span>
                                    ))
                                ) : (
                                    <span className="text-slate-500 text-xs">No fuel types registered</span>
                                )}
                            </div>
                        </div>

                        <div className="flex flex-col sm:flex-row gap-3 pt-2 border-t border-slate-800">
                            {detailsModal.pump.subscriptionStatus === 'pending' && (
                                <>
                                    <button
                                        onClick={() => handleApprove(detailsModal.pump._id)}
                                        disabled={!!actionLoading}
                                        className="flex-1 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-xl text-sm transition-colors flex items-center justify-center gap-1.5 disabled:opacity-50"
                                    >
                                        {actionLoading === detailsModal.pump._id + '-approve' ? (
                                            <Loader2 className="w-4 h-4 animate-spin" />
                                        ) : (
                                            <CheckCircle className="w-4 h-4" />
                                        )}
                                        Approve Pump (7d Trial)
                                    </button>
                                    <button
                                        onClick={() => handleSuspend(detailsModal.pump._id)}
                                        disabled={!!actionLoading}
                                        className="flex-1 py-2.5 bg-red-600 hover:bg-red-700 text-white font-semibold rounded-xl text-sm transition-colors flex items-center justify-center gap-1.5 disabled:opacity-50"
                                    >
                                        {actionLoading === detailsModal.pump._id + '-s' ? (
                                            <Loader2 className="w-4 h-4 animate-spin" />
                                        ) : (
                                            <XCircle className="w-4 h-4" />
                                        )}
                                        Disapprove / Reject
                                    </button>
                                </>
                            )}
                            {detailsModal.pump.subscriptionStatus === 'suspended' && (
                                <button
                                    onClick={() => handleActivate(detailsModal.pump._id)}
                                    disabled={!!actionLoading}
                                    className="flex-1 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-xl text-sm transition-colors flex items-center justify-center gap-1.5 disabled:opacity-50"
                                >
                                    {actionLoading === detailsModal.pump._id + '-a' ? (
                                        <Loader2 className="w-4 h-4 animate-spin" />
                                    ) : (
                                        <CheckCircle className="w-4 h-4" />
                                    )}
                                    Activate Pump
                                </button>
                            )}
                            {detailsModal.pump.subscriptionStatus !== 'pending' && detailsModal.pump.subscriptionStatus !== 'suspended' && (
                                <button
                                    onClick={() => handleSuspend(detailsModal.pump._id)}
                                    disabled={!!actionLoading}
                                    className="flex-1 py-2.5 bg-red-600 hover:bg-red-700 text-white font-semibold rounded-xl text-sm transition-colors flex items-center justify-center gap-1.5 disabled:opacity-50"
                                >
                                    {actionLoading === detailsModal.pump._id + '-s' ? (
                                        <Loader2 className="w-4 h-4 animate-spin" />
                                    ) : (
                                        <XCircle className="w-4 h-4" />
                                    )}
                                    Suspend Pump
                                </button>
                            )}
                            <button
                                onClick={() => setDetailsModal(null)}
                                className="flex-1 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold rounded-xl text-sm transition-colors"
                            >
                                Close Details
                            </button>
                        </div>
                    </motion.div>
                </div>
            )}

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
