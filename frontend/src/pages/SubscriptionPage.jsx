import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Crown, Check, Zap, Users, BarChart3, Tag,
    MessageSquare, Shield, Loader2, ArrowUpRight,
    Calendar, CheckCircle, X, AlertTriangle,
    CreditCard, Clock, TrendingUp, Gift, Fuel, Star
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getMyPump } from '../api/pump';
import api from '../api/index';
import { getPlanDetails, getPlanPrice } from '../config/plans';

// ── Plans config (reads from localStorage if super-admin changed it)
const DEFAULT_PLANS = [
    {
        id: 'Starter', name: 'Starter', price: getPlanDetails('Starter')?.price || '999', period: '/month',
        description: 'Perfect for small pumps getting started.',
        color: '#64748b', highlight: false, badge: null,
        features: [
            { text: '2 staff members',           ok: true  },
            { text: '100 customers',              ok: true  },
            { text: 'Basic analytics',            ok: true  },
            { text: 'Transaction management',     ok: true  },
            { text: 'Loyalty program',            ok: true  },
            { text: 'Promotions engine',          ok: false },
            { text: 'Customer feedback',          ok: false },
            { text: 'Priority 24/7 support',      ok: false },
        ],
    },
    {
        id: 'Standard', name: 'Standard', price: getPlanDetails('Standard')?.price || '2,499', period: '/month',
        description: 'Most popular for growing pump businesses.',
        color: '#f97316', highlight: true, badge: '⭐ MOST POPULAR',
        features: [
            { text: '10 staff members',           ok: true  },
            { text: '500 customers',              ok: true  },
            { text: 'Full analytics & reports',   ok: true  },
            { text: 'Transaction management',     ok: true  },
            { text: 'Loyalty program',            ok: true  },
            { text: 'Promotions engine',          ok: true  },
            { text: 'Customer feedback',          ok: true  },
            { text: 'Priority 24/7 support',      ok: false },
        ],
    },
    {
        id: 'Enterprise', name: 'Enterprise', price: getPlanDetails('Enterprise')?.price || '4,999', period: '/month',
        description: 'Unlimited scale for large pump networks.',
        color: '#8b5cf6', highlight: false, badge: null,
        features: [
            { text: 'Unlimited staff',            ok: true  },
            { text: 'Unlimited customers',        ok: true  },
            { text: 'Advanced analytics',         ok: true  },
            { text: 'Transaction management',     ok: true  },
            { text: 'Loyalty program',            ok: true  },
            { text: 'Promotions engine',          ok: true  },
            { text: 'Customer feedback',          ok: true  },
            { text: 'Priority 24/7 support',      ok: true  },
        ],
    },
];

const loadPlans = () => {
    try {
        const s = localStorage.getItem('fuelsync_plans');
        if (s) {
            const p = JSON.parse(s);
            // merge with DEFAULT_PLANS features (local storage may not have features)
            return p.map(lp => {
                const capitalizedId = lp.id.charAt(0).toUpperCase() + lp.id.slice(1).toLowerCase();
                const def = DEFAULT_PLANS.find(d => d.id === capitalizedId) || DEFAULT_PLANS[0];
                return { 
                    ...def, 
                    ...lp, 
                    id: capitalizedId,
                    features: def.features 
                };
            });
        }
    } catch { /**/ }
    return DEFAULT_PLANS;
};

const STATUS_CONFIG = {
    active:    { label: 'Active',    cls: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30' },
    trial:     { label: 'Free Trial',cls: 'bg-yellow-500/10  text-yellow-400  border-yellow-500/30'  },
    suspended: { label: 'Suspended', cls: 'bg-red-500/10     text-red-400     border-red-500/30'     },
    cancelled: { label: 'Cancelled', cls: 'bg-slate-700      text-slate-400   border-slate-600'      },
};

// ── Upgrade confirmation modal
function UpgradeModal({ plan, currentPlan, onConfirm, onClose, loading }) {
    const isUpgrade = DEFAULT_PLANS.findIndex(p => p.id === plan.id) >
                      DEFAULT_PLANS.findIndex(p => p.id === currentPlan);
    return (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={onClose}>
            <motion.div initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9 }}
                onClick={e => e.stopPropagation()}
                className="bg-slate-900 border border-slate-700 rounded-3xl p-7 max-w-md w-full shadow-2xl">
                <div className="flex items-center gap-3 mb-4">
                    <div className="w-12 h-12 rounded-2xl flex items-center justify-center"
                        style={{ backgroundColor: plan.color + '20' }}>
                        <Crown className="w-6 h-6" style={{ color: plan.color }} />
                    </div>
                    <div>
                        <h3 className="text-white font-bold text-lg">
                            {isUpgrade ? 'Upgrade' : 'Downgrade'} to {plan.name}
                        </h3>
                        <p className="text-slate-400 text-sm">₹{plan.price}/month</p>
                    </div>
                </div>

                <div className="p-4 rounded-2xl mb-5"
                    style={{ backgroundColor: plan.color + '08', borderColor: plan.color + '30', border: '1px solid' }}>
                    <p className="text-sm text-slate-300">
                        {isUpgrade
                            ? `You're about to upgrade from ${currentPlan} to ${plan.name}. Your new features will be available immediately.`
                            : `You're about to downgrade from ${currentPlan} to ${plan.name}. Some features may become unavailable.`
                        }
                    </p>
                </div>

                {!isUpgrade && (
                    <div className="flex items-start gap-2 p-3 bg-yellow-500/5 border border-yellow-500/20 rounded-xl mb-4">
                        <AlertTriangle className="w-4 h-4 text-yellow-400 flex-shrink-0 mt-0.5" />
                        <p className="text-yellow-400 text-xs">Staff accounts and customers above the new limit may lose access.</p>
                    </div>
                )}

                <p className="text-slate-500 text-xs mb-5">
                    ℹ️ In this demo, plan changes are applied immediately. In production, this would go through a payment gateway (Razorpay/Stripe).
                </p>

                <div className="flex gap-3">
                    <button onClick={onClose}
                        className="flex-1 py-3 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-sm font-medium transition-colors border border-slate-700">
                        Cancel
                    </button>
                    <button onClick={onConfirm} disabled={loading}
                        className="flex-1 py-3 rounded-xl text-white text-sm font-semibold transition-all disabled:opacity-50 flex items-center justify-center gap-2"
                        style={{ backgroundColor: plan.color }}>
                        {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <>
                            <CheckCircle className="w-4 h-4" />
                            Confirm {isUpgrade ? 'Upgrade' : 'Downgrade'}
                        </>}
                    </button>
                </div>
            </motion.div>
        </motion.div>
    );
}

// ── Main page
const SubscriptionPage = () => {
    const { pump, user } = useAuth();
    const [pumpData, setPumpData]       = useState(null);
    const [loading, setLoading]         = useState(true);
    const [upgrading, setUpgrading]     = useState(false);
    const [selectedPlan, setSelectedPlan] = useState(null);
    const [success, setSuccess]         = useState('');
    const [error, setError]             = useState('');
    const plans                         = loadPlans();

    const fetchPump = async () => {
        try {
            const { data } = await getMyPump();
            setPumpData(data);
        } catch (err) { console.error(err); }
        finally { setLoading(false); }
    };

    useEffect(() => { fetchPump(); }, []);

    const currentPlan  = pumpData?.subscriptionPlan  || pump?.subscriptionPlan  || 'Starter';
    const status       = pumpData?.subscriptionStatus || pump?.subscriptionStatus || 'active';
    const trialEnd     = pumpData?.trialEndDate;
    const themeColor   = pump?.themeColor || '#15803d';

    const currentPlanDef   = plans.find(p => p.id === currentPlan) || plans[0];
    const currentPlanIndex = plans.findIndex(p => p.id === currentPlan);

    const cycle = pumpData?.billingCycle || 'monthly';
    const rawPrice = getPlanPrice(currentPlan);
    let displayPrice = rawPrice;
    let displayPeriod = '/month';
    if (cycle === 'quarterly') {
        displayPrice = rawPrice * 3;
        displayPeriod = '/quarter';
    } else if (cycle === 'yearly') {
        displayPrice = rawPrice * 12;
        displayPeriod = '/year';
    }

    const handleConfirmUpgrade = async () => {
        if (!selectedPlan) return;
        setUpgrading(true);
        try {
            await api.put('/pump/subscription', { plan: selectedPlan.id });
            setSuccess(`Successfully ${DEFAULT_PLANS.findIndex(p=>p.id===selectedPlan.id) > DEFAULT_PLANS.findIndex(p=>p.id===currentPlan) ? 'upgraded' : 'downgraded'} to ${selectedPlan.name} plan!`);
            setSelectedPlan(null);
            fetchPump();
            setTimeout(() => setSuccess(''), 5000);
        } catch (err) {
            setError(err.response?.data?.message || `To change to ${selectedPlan.name}, please contact support@fuelsync.com`);
            setSelectedPlan(null);
            setTimeout(() => setError(''), 6000);
        } finally { setUpgrading(false); }
    };

    // Days left in trial
    const daysLeft = trialEnd
        ? Math.max(0, Math.ceil((new Date(trialEnd) - new Date()) / (1000 * 60 * 60 * 24)))
        : null;

    const statusCfg = STATUS_CONFIG[status] || STATUS_CONFIG.active;

    if (loading) return (
        <div className="flex items-center justify-center h-64">
            <Loader2 className="w-8 h-8 animate-spin" style={{ color: themeColor }} />
        </div>
    );

    return (
        <div className="space-y-6 max-w-5xl">

            {/* ── Page header */}
            <div>
                <h1 className="text-2xl font-bold text-white flex items-center gap-3">
                    <Crown className="w-6 h-6 text-orange-400" />
                    Subscription & Billing
                </h1>
                <p className="text-slate-400 text-sm mt-1">Manage your FuelSync plan, features, and usage</p>
            </div>

            {/* ── Alerts */}
            <AnimatePresence>
                {success && (
                    <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                        className="flex items-center gap-3 p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl">
                        <CheckCircle className="w-5 h-5 text-emerald-400 flex-shrink-0" />
                        <p className="text-emerald-400 text-sm font-medium">{success}</p>
                    </motion.div>
                )}
                {error && (
                    <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                        className="flex items-center gap-3 p-4 bg-orange-500/10 border border-orange-500/20 rounded-2xl">
                        <AlertTriangle className="w-5 h-5 text-orange-400 flex-shrink-0" />
                        <p className="text-orange-400 text-sm font-medium">{error}</p>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* ── Trial banner */}
            {status === 'trial' && daysLeft !== null && (
                <div className={`p-4 rounded-2xl border flex items-center gap-4 ${daysLeft <= 3 ? 'bg-red-500/5 border-red-500/20' : 'bg-yellow-500/5 border-yellow-500/20'}`}>
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${daysLeft <= 3 ? 'bg-red-500/15' : 'bg-yellow-500/15'}`}>
                        <Clock className={`w-5 h-5 ${daysLeft <= 3 ? 'text-red-400' : 'text-yellow-400'}`} />
                    </div>
                    <div className="flex-1">
                        <p className={`font-semibold text-sm ${daysLeft <= 3 ? 'text-red-400' : 'text-yellow-400'}`}>
                            {daysLeft === 0 ? 'Trial expires today!' : `${daysLeft} day${daysLeft !== 1 ? 's' : ''} left in your free trial`}
                        </p>
                        <p className="text-slate-400 text-xs mt-0.5">
                            Trial ends {trialEnd ? new Date(trialEnd).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' }) : ''}. Upgrade to keep your data and features.
                        </p>
                    </div>
                    <button onClick={() => document.getElementById('plans-section')?.scrollIntoView({ behavior: 'smooth' })}
                        className="px-4 py-2 bg-orange-500 hover:bg-orange-400 text-white rounded-xl text-sm font-semibold transition-colors flex-shrink-0">
                        Upgrade Now
                    </button>
                </div>
            )}

            {/* ── Current plan hero card */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
                {/* Coloured top strip */}
                <div className="h-2 w-full" style={{ backgroundColor: currentPlanDef.color }} />
                <div className="p-6">
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                        <div>
                            <p className="text-slate-400 text-xs font-semibold uppercase tracking-wider mb-2">Current Plan</p>
                            <div className="flex items-center gap-3 mb-2">
                                <h2 className="text-3xl font-extrabold text-white">{currentPlan}</h2>
                                <span className={`text-xs px-2.5 py-1 rounded-full border font-semibold ${statusCfg.cls}`}>
                                    {statusCfg.label}
                                </span>
                            </div>
                            <p className="text-slate-400 text-sm">{currentPlanDef.description}</p>
                        </div>
                        <div className="flex-shrink-0 text-right">
                            <p className="text-3xl font-extrabold text-white">₹{displayPrice.toLocaleString('en-IN')}</p>
                            <p className="text-slate-400 text-sm">{displayPeriod}</p>
                            {pumpData?.name && (
                                <p className="text-slate-500 text-xs mt-2">{pumpData.name} · /join/{pumpData.slug}</p>
                            )}
                        </div>
                    </div>

                    {/* Feature chips */}
                    <div className="flex flex-wrap gap-2 mt-5 pt-5 border-t border-slate-800">
                        {currentPlanDef.features.filter(f => f.ok).map(f => (
                            <span key={f.text} className="flex items-center gap-1.5 text-xs bg-slate-800 text-slate-300 px-3 py-1.5 rounded-lg border border-slate-700">
                                <Check className="w-3 h-3 text-emerald-400 flex-shrink-0" />
                                {f.text}
                            </span>
                        ))}
                    </div>

                    {/* Usage stats */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-5">
                        {[
                            { icon: Users,    label: 'Staff',      value: currentPlan === 'Enterprise' ? '∞' : currentPlan === 'Standard' ? '10' : '2',    sub: 'allowed' },
                            { icon: Users,    label: 'Customers',  value: currentPlan === 'Enterprise' ? '∞' : currentPlan === 'Standard' ? '500' : '100', sub: 'allowed' },
                            { icon: BarChart3,label: 'Analytics',  value: currentPlan === 'Enterprise' ? 'Advanced' : currentPlan === 'Standard' ? 'Full' : 'Basic', sub: 'level' },
                            { icon: Tag,      label: 'Promotions', value: currentPlan === 'Starter' ? '✗' : '✓',  sub: currentPlan === 'Starter' ? 'not included' : 'included' },
                        ].map(({ icon: Icon, label, value, sub }) => (
                            <div key={label} className="bg-slate-800/60 rounded-xl p-3 text-center">
                                <Icon className="w-4 h-4 mx-auto mb-1.5" style={{ color: currentPlanDef.color }} />
                                <p className="text-white font-bold text-sm">{value}</p>
                                <p className="text-slate-500 text-xs">{label}</p>
                                <p className="text-slate-600 text-[10px]">{sub}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* ── Plans comparison */}
            <div id="plans-section">
                <div className="flex items-center justify-between mb-4">
                    <h2 className="text-lg font-bold text-white">Available Plans</h2>
                    <span className="text-slate-500 text-xs">Click a plan to upgrade or downgrade</span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                    {plans.map((plan, idx) => {
                        const isCurrent = plan.id === currentPlan;
                        const planIdx   = DEFAULT_PLANS.findIndex(p => p.id === plan.id);
                        const isUpgrade = planIdx > currentPlanIndex;
                        return (
                            <motion.div key={plan.id}
                                initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: idx * 0.08 }}
                                className={`relative bg-slate-900 rounded-2xl border-2 transition-all duration-200 overflow-hidden
                                    ${isCurrent ? '' : 'hover:scale-[1.02] cursor-pointer'}
                                `}
                                style={{ borderColor: isCurrent ? plan.color : '#1e293b' }}
                                onClick={() => !isCurrent && setSelectedPlan(plan)}>

                                {/* Top colour bar */}
                                <div className="h-1.5" style={{ backgroundColor: plan.color }} />

                                {/* Badge */}
                                {plan.badge && (
                                    <div className="absolute top-4 right-4">
                                        <span className="text-xs font-bold px-2.5 py-1 rounded-full text-white"
                                            style={{ backgroundColor: plan.color }}>
                                            {plan.badge}
                                        </span>
                                    </div>
                                )}
                                {isCurrent && (
                                    <div className="absolute top-4 right-4">
                                        <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-slate-700 text-slate-300 border border-slate-600">
                                            CURRENT
                                        </span>
                                    </div>
                                )}

                                <div className="p-5">
                                    <div className="mb-4">
                                        <div className="flex items-center gap-2 mb-1">
                                            <div className="w-7 h-7 rounded-lg flex items-center justify-center"
                                                style={{ backgroundColor: plan.color + '20' }}>
                                                <Crown className="w-3.5 h-3.5" style={{ color: plan.color }} />
                                            </div>
                                            <h3 className="text-white font-bold">{plan.name}</h3>
                                        </div>
                                        <p className="text-slate-400 text-xs">{plan.description}</p>
                                    </div>

                                    <div className="mb-5">
                                        <span className="text-2xl font-extrabold text-white">₹{plan.price}</span>
                                        <span className="text-slate-400 text-sm">{plan.period}</span>
                                    </div>

                                    <ul className="space-y-2 mb-5">
                                        {plan.features.map(f => (
                                            <li key={f.text} className={`flex items-center gap-2 text-xs ${f.ok ? 'text-slate-300' : 'text-slate-600'}`}>
                                                <div className={`w-4 h-4 rounded-full flex items-center justify-center flex-shrink-0 ${f.ok ? 'bg-emerald-500/15' : 'bg-slate-800'}`}>
                                                    {f.ok
                                                        ? <Check className="w-2.5 h-2.5 text-emerald-400" />
                                                        : <X className="w-2.5 h-2.5 text-slate-600" />
                                                    }
                                                </div>
                                                {f.text}
                                            </li>
                                        ))}
                                    </ul>

                                    {isCurrent ? (
                                        <div className="w-full py-2.5 rounded-xl border border-slate-700 text-slate-500 text-sm font-medium text-center">
                                            ✓ Your Current Plan
                                        </div>
                                    ) : (
                                        <button
                                            onClick={e => { e.stopPropagation(); setSelectedPlan(plan); }}
                                            className="w-full py-2.5 rounded-xl text-white text-sm font-semibold transition-all flex items-center justify-center gap-1.5 hover:opacity-90"
                                            style={{ backgroundColor: plan.color }}>
                                            {isUpgrade ? 'Upgrade' : 'Downgrade'} to {plan.name}
                                            <ArrowUpRight className="w-3.5 h-3.5" />
                                        </button>
                                    )}
                                </div>
                            </motion.div>
                        );
                    })}
                </div>
            </div>

            {/* ── Plan perks */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
                <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
                    <Star className="w-4 h-4 text-yellow-400" />
                    All Plans Include
                </h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    {[
                        { icon: Fuel,          label: 'Fuel Price Management',  desc: 'Live price updates' },
                        { icon: Gift,          label: 'Loyalty Rewards',         desc: 'Points & redemption' },
                        { icon: TrendingUp,    label: 'Revenue Tracking',        desc: 'Sales analytics' },
                        { icon: Shield,        label: 'Data Security',           desc: 'Fully isolated data' },
                        { icon: Users,         label: 'Customer Portal',         desc: 'Self-serve loyalty' },
                        { icon: CreditCard,    label: 'Transaction Logs',        desc: 'Full history' },
                        { icon: MessageSquare, label: 'Email Support',           desc: 'Dedicated team' },
                        { icon: Zap,           label: 'Auto Updates',            desc: 'Always latest' },
                    ].map(item => (
                        <div key={item.label} className="bg-slate-800/60 rounded-xl p-3 flex items-start gap-2.5">
                            <div className="w-7 h-7 rounded-lg bg-orange-500/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                                <item.icon className="w-3.5 h-3.5 text-orange-400" />
                            </div>
                            <div>
                                <p className="text-white text-xs font-medium">{item.label}</p>
                                <p className="text-slate-500 text-[10px]">{item.desc}</p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* ── Billing & Support */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {/* Billing info */}
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
                    <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
                        <CreditCard className="w-4 h-4 text-orange-400" />
                        Billing Information
                    </h3>
                    <div className="space-y-3">
                        {[
                            { label: 'Plan',           value: currentPlan },
                            { label: 'Status',         value: statusCfg.label },
                            { label: 'Billing Cycle',  value: cycle.charAt(0).toUpperCase() + cycle.slice(1) },
                            { label: 'Next Renewal',   value: status === 'trial' && trialEnd ? new Date(trialEnd).toLocaleDateString('en-IN') : '—' },
                            { label: 'Amount Due',     value: status === 'trial' ? 'After trial ends' : `₹${displayPrice.toLocaleString('en-IN')}${displayPeriod}` },
                        ].map(row => (
                            <div key={row.label} className="flex justify-between py-2 border-b border-slate-800/60 last:border-0">
                                <span className="text-slate-400 text-sm">{row.label}</span>
                                <span className="text-white text-sm font-medium">{row.value}</span>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Support */}
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
                    <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
                        <Shield className="w-4 h-4 text-orange-400" />
                        Need Help?
                    </h3>
                    <p className="text-slate-400 text-sm mb-5">
                        Contact our support team for plan changes, custom pricing for large pump networks, invoices, or any billing queries.
                    </p>
                    <div className="space-y-3">
                        <a href="mailto:support@fuelsync.com"
                            className="flex items-center gap-3 p-3 bg-slate-800 hover:bg-slate-700 rounded-xl transition-colors group">
                            <div className="w-8 h-8 bg-orange-500/10 rounded-lg flex items-center justify-center flex-shrink-0">
                                <MessageSquare className="w-4 h-4 text-orange-400" />
                            </div>
                            <div className="flex-1">
                                <p className="text-white text-sm font-medium">Email Support</p>
                                <p className="text-slate-500 text-xs">support@fuelsync.com</p>
                            </div>
                            <ArrowUpRight className="w-4 h-4 text-slate-500 group-hover:text-orange-400 transition-colors" />
                        </a>
                        <a href="tel:+918888888888"
                            className="flex items-center gap-3 p-3 bg-slate-800 hover:bg-slate-700 rounded-xl transition-colors group">
                            <div className="w-8 h-8 bg-blue-500/10 rounded-lg flex items-center justify-center flex-shrink-0">
                                <Shield className="w-4 h-4 text-blue-400" />
                            </div>
                            <div className="flex-1">
                                <p className="text-white text-sm font-medium">Phone Support</p>
                                <p className="text-slate-500 text-xs">+91 88888 88888 (Enterprise only)</p>
                            </div>
                            <ArrowUpRight className="w-4 h-4 text-slate-500 group-hover:text-blue-400 transition-colors" />
                        </a>
                    </div>
                </div>
            </div>

            {/* Upgrade modal */}
            <AnimatePresence>
                {selectedPlan && (
                    <UpgradeModal
                        plan={selectedPlan}
                        currentPlan={currentPlan}
                        onConfirm={handleConfirmUpgrade}
                        onClose={() => setSelectedPlan(null)}
                        loading={upgrading}
                    />
                )}
            </AnimatePresence>
        </div>
    );
};

export default SubscriptionPage;
