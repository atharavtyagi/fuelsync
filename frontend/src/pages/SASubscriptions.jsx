import { useState, useEffect } from 'react';
import { CreditCard, CheckCircle, XCircle, Clock, Crown, Loader2, Building2 } from 'lucide-react';
import { getAllPumps, updateSubscription } from '../api/superAdmin';
import { motion } from 'framer-motion';

import { getPlanPrice, getPlanDetails } from '../config/plans';

export default function SASubscriptions() {
    const planInfo = {
        Starter:    { price: getPlanPrice('Starter', 999),  color: 'bg-slate-700 text-slate-300', features: '2 staff · 100 customers' },
        Standard:   { price: getPlanPrice('Standard', 2499), color: 'bg-blue-500/20 text-blue-400', features: '10 staff · 500 customers' },
        Enterprise: { price: getPlanPrice('Enterprise', 4999), color: 'bg-orange-500/20 text-orange-400', features: 'Unlimited everything' },
    };

    const [pumps, setPumps]           = useState([]);
    const [loading, setLoading]       = useState(true);
    const [modal, setModal]           = useState(null);
    const [newPlan, setNewPlan]       = useState('');
    const [newStatus, setNewStatus]   = useState('');
    const [newRenewalDate, setNewRenewalDate] = useState('');
    const [newTrialEndDate, setNewTrialEndDate] = useState('');
    const [actionLoading, setActionLoading] = useState(false);

    const fetch = async () => {
        setLoading(true);
        try { const { data } = await getAllPumps({}); setPumps(data.pumps || []); }
        catch (e) { console.error(e); } finally { setLoading(false); }
    };
    useEffect(() => { fetch(); }, []);

    const handleUpdate = async () => {
        setActionLoading(true);
        try {
            await updateSubscription(modal._id, {
                subscriptionPlan: newPlan,
                subscriptionStatus: newStatus,
                renewalDate: newStatus === 'active' ? (newRenewalDate || null) : null,
                trialEndDate: newStatus === 'trial' ? (newTrialEndDate || null) : null
            });
            setModal(null); fetch();
        }
        catch (e) { console.error(e); } finally { setActionLoading(false); }
    };

    const mrr = pumps.reduce((sum, p) => sum + (planInfo[p.subscriptionPlan]?.price || 0), 0);

    return (
        <div className="min-h-screen bg-slate-950 p-6">
            <div className="mb-6">
                <h1 className="text-2xl font-bold text-white">Subscriptions</h1>
                <p className="text-slate-400 text-sm mt-1">Manage plans and billing across all pumps</p>
            </div>

            {/* MRR summary */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 md:col-span-1">
                    <p className="text-slate-400 text-xs mb-1">Est. Monthly Revenue</p>
                    <p className="text-3xl font-bold text-emerald-400">₹{mrr.toLocaleString('en-IN')}</p>
                    <p className="text-slate-500 text-xs mt-1">across {pumps.length} pumps</p>
                </div>
                {Object.entries(planInfo).map(([plan, info]) => (
                    <div key={plan} className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
                        <span className={`text-xs px-2 py-0.5 rounded-md font-medium ${info.color}`}>{plan}</span>
                        <p className="text-2xl font-bold text-white mt-2">
                            {pumps.filter(p => p.subscriptionPlan === plan).length}
                        </p>
                        <p className="text-slate-500 text-xs mt-0.5">pumps · ₹{info.price}/mo each</p>
                    </div>
                ))}
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
                <div className="p-5 border-b border-slate-800">
                    <h2 className="text-white font-semibold">All Subscriptions</h2>
                </div>
                {loading ? (
                    <div className="p-16 flex justify-center"><Loader2 className="w-8 h-8 text-orange-500 animate-spin" /></div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead>
                                <tr className="border-b border-slate-800">
                                    {['PUMP', 'CURRENT PLAN', 'STATUS', 'MONTHLY CHARGE', 'TRIAL END', 'ACTION'].map(h => (
                                        <th key={h} className="text-left text-xs font-semibold text-slate-400 px-5 py-3">{h}</th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {pumps.map(pump => (
                                    <tr key={pump._id} className="border-b border-slate-800/50 hover:bg-slate-800/30 transition-colors">
                                        <td className="px-5 py-4">
                                            <div className="flex items-center gap-3">
                                                <div className="w-8 h-8 rounded-lg flex items-center justify-center text-white text-sm font-bold"
                                                    style={{ backgroundColor: pump.themeColor || '#f97316' }}>
                                                    {pump.name.charAt(0)}
                                                </div>
                                                <div>
                                                    <p className="text-white font-medium text-sm">{pump.name}</p>
                                                    <p className="text-slate-500 text-xs">{pump.ownerName}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-5 py-4">
                                            <span className={`text-xs px-2.5 py-1 rounded-md font-semibold ${planInfo[pump.subscriptionPlan]?.color || 'bg-slate-700 text-slate-300'}`}>
                                                {pump.subscriptionPlan}
                                            </span>
                                        </td>
                                        <td className="px-5 py-4">
                                            <span className={`text-xs px-2.5 py-1 rounded-full border font-medium ${
                                                pump.subscriptionStatus === 'active' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30' :
                                                pump.subscriptionStatus === 'trial'  ? 'bg-yellow-500/10 text-yellow-400 border-yellow-500/30' :
                                                'bg-red-500/10 text-red-400 border-red-500/30'
                                            }`}>
                                                {pump.subscriptionStatus}
                                            </span>
                                        </td>
                                        <td className="px-5 py-4 text-white font-semibold text-sm">
                                            ₹{(planInfo[pump.subscriptionPlan]?.price || 0).toLocaleString('en-IN')}
                                        </td>
                                        <td className="px-5 py-4 text-slate-400 text-xs">
                                            {pump.trialEndDate ? new Date(pump.trialEndDate).toLocaleDateString('en-IN') : '—'}
                                        </td>
                                        <td className="px-5 py-4">
                                            <button onClick={() => {
                                                setModal(pump);
                                                setNewPlan(pump.subscriptionPlan);
                                                setNewStatus(pump.subscriptionStatus);
                                                setNewRenewalDate(pump.renewalDate ? new Date(pump.renewalDate).toISOString().split('T')[0] : '');
                                                setNewTrialEndDate(pump.trialEndDate ? new Date(pump.trialEndDate).toISOString().split('T')[0] : '');
                                            }}
                                                className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 rounded-lg text-xs font-medium transition-colors">
                                                <Crown className="w-3 h-3" /> Change Plan
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {modal && (
                <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                    <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
                        className="bg-slate-900 border border-slate-700 rounded-2xl p-6 w-full max-w-sm shadow-2xl">
                        <h3 className="text-white font-semibold text-lg mb-1">Change Plan</h3>
                        <p className="text-slate-400 text-sm mb-4">{modal.name}</p>
                        <div className="space-y-2 mb-4">
                            {Object.entries(planInfo).map(([plan, info]) => (
                                <button key={plan} onClick={() => setNewPlan(plan)}
                                    className={`w-full flex justify-between items-center px-4 py-3 rounded-xl border transition-all ${newPlan === plan ? 'border-orange-500 bg-orange-500/10' : 'border-slate-700 hover:border-slate-600'}`}>
                                    <div>
                                        <p className={`font-semibold text-sm ${newPlan === plan ? 'text-orange-400' : 'text-white'}`}>{plan}</p>
                                        <p className="text-slate-500 text-xs">{info.features}</p>
                                    </div>
                                    <div className="flex items-center gap-2 text-slate-400 text-sm">
                                        ₹{info.price}/mo
                                        {newPlan === plan && <CheckCircle className="w-4 h-4 text-orange-400" />}
                                    </div>
                                </button>
                            ))}
                        </div>
                        {/* Status Select */}
                        <div className="mt-4">
                            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Subscription Status</label>
                            <select value={newStatus} onChange={e => setNewStatus(e.target.value)}
                                className="w-full bg-slate-800 border border-slate-700 text-white rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-orange-500 transition-colors">
                                <option value="trial">Free Trial</option>
                                <option value="active">Active (Paid)</option>
                                <option value="suspended">Suspended</option>
                                <option value="cancelled">Cancelled</option>
                            </select>
                        </div>

                        {/* Date Picker depending on Status */}
                        {newStatus === 'trial' && (
                            <div className="mt-4 mb-5">
                                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Trial End Date</label>
                                <input type="date" value={newTrialEndDate} onChange={e => setNewTrialEndDate(e.target.value)}
                                    className="w-full bg-slate-800 border border-slate-700 text-white rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-orange-500 transition-colors" />
                            </div>
                        )}
                        {newStatus === 'active' && (
                            <div className="mt-4 mb-5">
                                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Next Billing / Renewal Date</label>
                                <input type="date" value={newRenewalDate} onChange={e => setNewRenewalDate(e.target.value)}
                                    className="w-full bg-slate-800 border border-slate-700 text-white rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-orange-500 transition-colors" />
                            </div>
                        )}
                        {['suspended', 'cancelled'].includes(newStatus) && <div className="mb-5" />}

                        <div className="flex gap-3">
                            <button onClick={() => setModal(null)} className="flex-1 py-2.5 bg-slate-800 text-white rounded-xl text-sm">Cancel</button>
                            <button onClick={handleUpdate} disabled={actionLoading}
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
