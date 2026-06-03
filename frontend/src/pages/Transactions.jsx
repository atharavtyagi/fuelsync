import { useState, useEffect, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { useSearch } from '../context/SearchContext';
import TransactionTable from '../components/TransactionTable';
import {
    getAllTransactions, getUserTransactions, addTransaction as apiAddTransaction,
    updateTransaction, deleteTransaction as apiDeleteTransaction,
    getPrices, getCustomers, getAvailableRedemptions, getSettings, getStaff
} from '../api/transactions';
import {
    Plus, User, Droplet, Gift, Star, CheckCircle, Zap,
    X, AlertTriangle, Loader2, Search, Filter,
    Trash2, RefreshCw, ChevronLeft, ChevronRight,
    IndianRupee, TrendingUp, BarChart3, Fuel
} from 'lucide-react';

// All known fuel colours — grows as new types added
const FUEL_COLORS = {
    Petrol:            '#15803d',
    'Premium Petrol':  '#ef4444',
    Premium:           '#ef4444',
    Diesel:            '#1e40af',
    CNG:               '#eab308',
    LPG:               '#4ade80',
    rpg:               '#4ade80',
    RPG:               '#4ade80',
    'EV Charging':     '#22c55e',
    EV:                '#22c55e',
    ev:                '#22c55e',
};

const inputCls  = 'w-full bg-slate-800 border border-slate-700 text-white rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-orange-500 transition-colors placeholder-slate-500';
const Label = ({ children }) => (
    <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">{children}</label>
);

// ── Delete Modal ───────────────────────────────────────────────
const DeleteModal = ({ onConfirm, onClose }) => (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
        onClick={onClose}>
        <motion.div initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9 }}
            onClick={e => e.stopPropagation()}
            className="bg-slate-900 border border-slate-700 rounded-2xl p-6 max-w-sm w-full shadow-2xl">
            <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-xl bg-red-500/10 flex items-center justify-center">
                    <Trash2 className="w-5 h-5 text-red-400" />
                </div>
                <h3 className="text-white font-bold">Delete Transaction?</h3>
            </div>
            <p className="text-slate-400 text-sm mb-1">This will permanently remove the transaction.</p>
            <p className="text-slate-500 text-xs mb-5">⚠️ Points earned from this transaction will be reversed from the customer's balance.</p>
            <div className="flex gap-3">
                <button onClick={onClose} className="flex-1 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-sm font-medium border border-slate-700 transition-colors">Cancel</button>
                <button onClick={onConfirm} className="flex-1 py-2.5 bg-red-500 hover:bg-red-400 text-white rounded-xl text-sm font-semibold transition-colors">Delete & Reverse Points</button>
            </div>
        </motion.div>
    </motion.div>
);

// ── New / Edit Transaction Form ────────────────────────────────
const TransactionForm = ({ editingTx, customers, prices, onClose, onSave, themeColor, pumpFuelTypes = ['Petrol', 'Diesel', 'CNG'], loyaltyConfig }) => {
    const defaultFuel = pumpFuelTypes[0] || 'Petrol';
    const BLANK = { userId: '', fuelType: defaultFuel, liters: '', amount: '', isDoublePoints: false, redeemedPoints: '' };
    const [form, setForm]           = useState(editingTx ? {
        ...editingTx,
        userId: editingTx.userId?._id || editingTx.userId || '',
    } : BLANK);
    const [approvedBalance, setApprBalance] = useState(0);
    const [saving, setSaving]       = useState(false);
    const [error, setError]         = useState('');

    const set = (k, v) => setForm(p => ({ ...p, [k]: v }));

    // Auto-calculations are handled directly in field onChange handlers to support bidirectional updates.

    // Fetch approved credit balance
    useEffect(() => {
        if (!form.userId || editingTx) { setApprBalance(0); return; }
        getAvailableRedemptions(form.userId)
            .then(({ data }) => setApprBalance(data.available || 0))
            .catch(() => setApprBalance(0));
    }, [form.userId]);

    const selectedCustomer = customers.find(c => c._id === form.userId);
    const discountAmt = form.redeemedPoints ? parseInt(form.redeemedPoints) || 0 : 0;
    const baseAmt     = parseFloat(form.amount) || 0;
    const finalAmt    = Math.max(0, baseAmt - discountAmt).toFixed(2);

    // ── Loyalty-aware points calculation ──────────────────────
    const loyaltyOn      = loyaltyConfig?.enabled !== false;
    const eligibleFuels  = loyaltyConfig?.eligibleFuelTypes || [];   // empty = all eligible
    const fuelEligible   = loyaltyOn && (eligibleFuels.length === 0 || eligibleFuels.includes(form.fuelType));
    const systemType     = loyaltyConfig?.pointsSystemType || 'currency';

    let pointsEarned = 0;
    if (fuelEligible) {
        if (systemType === 'volume') {
            const litersVal = parseFloat(form.liters) || 0;
            if (litersVal > 0) {
                const fuelRatesVolume = loyaltyConfig?.fuelRatesVolume || {};
                const fuelSpecificRateVolume = fuelRatesVolume[form.fuelType];
                if (fuelSpecificRateVolume !== undefined && fuelSpecificRateVolume !== null && fuelSpecificRateVolume !== '') {
                    pointsEarned = litersVal * parseFloat(fuelSpecificRateVolume);
                } else {
                    const pointsPerLitre = loyaltyConfig?.pointsPerLitre ?? 1;
                    pointsEarned = litersVal * pointsPerLitre;
                }
            }
        } else {
            // currency mode
            const ppu = loyaltyConfig?.pointsPerUnit || 100;
            const fuelRates = loyaltyConfig?.fuelRates || {};
            const fuelSpecificRate = fuelRates[form.fuelType];
            if (baseAmt > 0) {
                if (fuelSpecificRate !== undefined && fuelSpecificRate !== null && fuelSpecificRate !== '') {
                    pointsEarned = baseAmt * (parseFloat(fuelSpecificRate) / 100);
                } else {
                    pointsEarned = baseAmt / ppu;
                }
            }
        }
        pointsEarned = Math.round(pointsEarned * 100) / 100;

        if (form.isDoublePoints) {
            pointsEarned *= 2;
            pointsEarned = Math.round(pointsEarned * 100) / 100;
        }
    }

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        if (!form.userId) { setError('Please select a customer'); return; }
        if (!form.liters || parseFloat(form.liters) <= 0) { setError('Enter valid quantity'); return; }
        if (!form.amount || parseFloat(form.amount) <= 0) { setError('Amount must be greater than 0'); return; }
        setSaving(true);
        try {
            const payload = {
                ...form,
                amount: parseFloat(finalAmt),
                liters: parseFloat(form.liters),
                redeemedPoints: discountAmt,
            };
            await onSave(payload);
            onClose();
        } catch (err) {
            setError(err.response?.data?.message || err.message || 'Failed to save transaction');
        } finally { setSaving(false); }
    };

    return (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={onClose}>
            <motion.div initial={{ scale: 0.95, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.95, opacity: 0 }}
                onClick={e => e.stopPropagation()}
                className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-2xl shadow-2xl overflow-hidden max-h-[92vh] flex flex-col">

                {/* Header */}
                <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 flex-shrink-0">
                    <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-xl flex items-center justify-center" style={{ backgroundColor: themeColor + '20' }}>
                            <Fuel className="w-4 h-4" style={{ color: themeColor }} />
                        </div>
                        <h3 className="text-white font-bold">{editingTx ? 'Edit Transaction' : 'New Transaction'}</h3>
                    </div>
                    <button onClick={onClose} className="p-1.5 text-slate-500 hover:text-white hover:bg-slate-800 rounded-lg transition-colors">
                        <X className="w-4 h-4" />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="overflow-y-auto flex-1">
                    <div className="px-6 py-5 space-y-6">

                        {/* Error */}
                        <AnimatePresence>
                            {error && (
                                <motion.div initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                                    className="flex items-center gap-2 p-3 bg-red-500/10 border border-red-500/20 rounded-xl">
                                    <AlertTriangle className="w-4 h-4 text-red-400 flex-shrink-0" />
                                    <p className="text-red-400 text-sm">{error}</p>
                                </motion.div>
                            )}
                        </AnimatePresence>

                        {/* ── Section 1: Customer ── */}
                        <div>
                            <div className="flex items-center gap-2 mb-3">
                                <User className="w-4 h-4" style={{ color: themeColor }} />
                                <h4 className="text-white font-semibold text-sm">Customer</h4>
                            </div>
                            <select required className={inputCls} value={form.userId}
                                onChange={e => set('userId', e.target.value)}
                                disabled={!!editingTx}>
                                <option value="">Select a customer…</option>
                                {customers.map(c => (
                                    <option key={c._id} value={c._id}>{c.name} — {c.points} pts</option>
                                ))}
                            </select>
                            {selectedCustomer && (
                                <motion.div initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }}
                                    className="flex items-center gap-3 mt-2.5 p-3 bg-slate-800/60 rounded-xl">
                                    <div className="w-8 h-8 rounded-xl flex items-center justify-center text-white text-xs font-bold"
                                        style={{ backgroundColor: themeColor + '30', color: themeColor }}>
                                        {selectedCustomer.name[0].toUpperCase()}
                                    </div>
                                    <div>
                                        <p className="text-white text-sm font-semibold">{selectedCustomer.name}</p>
                                        <p className="text-slate-400 text-xs mt-0.5">{selectedCustomer.email} {selectedCustomer.phone ? `· ${selectedCustomer.phone}` : ''}</p>
                                        {selectedCustomer.vehicleNumber && (
                                            <p className="text-xs mt-1 font-mono px-1.5 py-0.5 rounded-md w-fit bg-slate-800 text-slate-300 border border-slate-700 flex items-center gap-1">
                                                🚗 {selectedCustomer.vehicleNumber} ({selectedCustomer.vehicleType})
                                            </p>
                                        )}
                                        <p className="text-slate-500 text-xs mt-1 font-medium">{(selectedCustomer.points || 0).toLocaleString('en-IN')} loyalty points available</p>
                                    </div>
                                    {approvedBalance > 0 && (
                                        <div className="ml-auto text-right">
                                            <p className="text-emerald-400 text-xs font-bold">₹{approvedBalance}</p>
                                            <p className="text-slate-600 text-[10px]">credit balance</p>
                                        </div>
                                    )}
                                </motion.div>
                            )}
                        </div>

                        {/* ── Section 2: Fuel & Quantity ── */}
                        <div>
                            <div className="flex items-center gap-2 mb-3">
                                <Droplet className="w-4 h-4" style={{ color: themeColor }} />
                                <h4 className="text-white font-semibold text-sm">Fuel & Quantity</h4>
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                {/* Fuel type selector */}
                                <div>
                                    <Label>Fuel Type</Label>
                                    <div className={`grid gap-2 ${
                                        pumpFuelTypes.length <= 2 ? 'grid-cols-2' :
                                        pumpFuelTypes.length === 3 ? 'grid-cols-3' :
                                        pumpFuelTypes.length === 4 ? 'grid-cols-4' : 'grid-cols-5'
                                    }`}>
                                        {pumpFuelTypes.map(type => (
                                            <button key={type} type="button"
                                                onClick={() => {
                                                    setForm(p => {
                                                        const next = { ...p, fuelType: type };
                                                        if (p.liters && prices[type]) {
                                                            next.amount = (parseFloat(p.liters) * prices[type]).toFixed(2);
                                                        }
                                                        return next;
                                                    });
                                                }}
                                                className={`relative py-3 rounded-xl border text-sm font-bold transition-all ${form.fuelType === type ? 'text-white border-transparent' : 'border-slate-700 bg-slate-800 text-slate-400 hover:text-white'}`}
                                                style={form.fuelType === type ? { backgroundColor: FUEL_COLORS[type] || themeColor, borderColor: FUEL_COLORS[type] || themeColor } : {}}>
                                                {type}
                                                {prices[type] && (
                                                    <span className="absolute -top-2 -right-2 text-[10px] px-1.5 py-0.5 rounded-full bg-slate-900 border border-slate-700 text-slate-300">
                                                        ₹{prices[type]}
                                                    </span>
                                                )}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                                {/* Liters */}
                                <div>
                                    <Label>Quantity</Label>
                                    <div className="relative">
                                        <input type="number" step="0.01" min="0.01" required
                                            className={`${inputCls} pr-16`}
                                            value={form.liters}
                                            onChange={e => {
                                                const lits = e.target.value;
                                                setForm(p => {
                                                    const next = { ...p, liters: lits };
                                                    if (lits && prices[p.fuelType]) {
                                                        next.amount = (parseFloat(lits) * prices[p.fuelType]).toFixed(2);
                                                    } else {
                                                        next.amount = '';
                                                    }
                                                    return next;
                                                });
                                            }}
                                            placeholder="0.00" />
                                        <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-500 text-xs font-medium">L / Kg</span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* ── Section 3: Amount override ── */}
                        <div>
                            <Label>Amount (₹) — auto-calculated, override if needed</Label>
                            <div className="relative">
                                <IndianRupee className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                                <input type="number" step="0.01" min="0.01" required
                                    className={`${inputCls} pl-9`}
                                    value={form.amount}
                                    onChange={e => {
                                        const amt = e.target.value;
                                        setForm(p => {
                                            const next = { ...p, amount: amt };
                                            if (amt && prices[p.fuelType] && prices[p.fuelType] > 0) {
                                                next.liters = (parseFloat(amt) / prices[p.fuelType]).toFixed(2);
                                            } else {
                                                next.liters = '';
                                            }
                                            return next;
                                        });
                                    }}
                                    placeholder="0.00" />
                            </div>
                        </div>

                        {/* ── Section 4: Rewards ── */}
                        <div>
                            <div className="flex items-center gap-2 mb-3">
                                <Gift className="w-4 h-4" style={{ color: themeColor }} />
                                <h4 className="text-white font-semibold text-sm">Rewards & Discounts</h4>
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                {/* Double points toggle */}
                                <button type="button"
                                    onClick={() => set('isDoublePoints', !form.isDoublePoints)}
                                    className={`flex items-center gap-3 p-4 rounded-xl border transition-all text-left ${form.isDoublePoints ? 'border-purple-500/40 bg-purple-500/10' : 'border-slate-700 bg-slate-800 hover:border-slate-600'}`}>
                                    <div className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 ${form.isDoublePoints ? 'bg-purple-500/20' : 'bg-slate-700'}`}>
                                        <Zap className={`w-4 h-4 ${form.isDoublePoints ? 'text-purple-400' : 'text-slate-500'}`} />
                                    </div>
                                    <div>
                                        <p className={`text-sm font-bold ${form.isDoublePoints ? 'text-purple-300' : 'text-slate-300'}`}>Double Points</p>
                                        <p className="text-xs text-slate-500">Apply 2× multiplier</p>
                                    </div>
                                    <div className={`ml-auto w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-all ${form.isDoublePoints ? 'border-purple-500 bg-purple-500' : 'border-slate-600'}`}>
                                        {form.isDoublePoints && <CheckCircle className="w-3 h-3 text-white" />}
                                    </div>
                                </button>

                                {/* Redeem credit */}
                                <div>
                                    <div className="flex items-center justify-between mb-1.5">
                                        <Label>Redeem Credit</Label>
                                        <span className="text-xs text-emerald-400 font-semibold">Avail: ₹{approvedBalance}</span>
                                    </div>
                                    <div className="relative">
                                        <IndianRupee className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                                        <input type="number" min="0" max={approvedBalance}
                                            className={`${inputCls} pl-9`}
                                            value={form.redeemedPoints}
                                            onChange={e => {
                                                const val = parseInt(e.target.value) || '';
                                                if (val > approvedBalance) return;
                                                set('redeemedPoints', val);
                                            }}
                                            disabled={!form.userId || editingTx || approvedBalance <= 0}
                                            placeholder={approvedBalance > 0 ? `Max ₹${approvedBalance}` : 'No credit available'} />
                                    </div>
                                    <p className="text-slate-600 text-xs mt-1">Only approved redemption credit can be used</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* ── Live summary bar ── */}
                    <div className="mx-6 mb-5 rounded-2xl overflow-hidden" style={{ background: `linear-gradient(135deg, #1e293b 0%, #0f172a 100%)`, border: `1px solid ${themeColor}30` }}>
                        <div className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                            <div className="flex gap-6">
                                <div>
                                    <p className="text-slate-500 text-xs mb-0.5">Base Amount</p>
                                    <p className="text-white font-bold">₹{Number(form.amount || 0).toLocaleString('en-IN')}</p>
                                </div>
                                {discountAmt > 0 && (
                                    <div>
                                        <p className="text-slate-500 text-xs mb-0.5">Discount</p>
                                        <p className="text-orange-400 font-bold">−₹{discountAmt.toLocaleString('en-IN')}</p>
                                    </div>
                                )}
                                <div>
                                    <p className="text-slate-500 text-xs mb-0.5">Points to Earn</p>
                                    {fuelEligible ? (
                                        <div className="flex items-center gap-1">
                                            <Star className="w-3.5 h-3.5 text-yellow-400" />
                                            <span className="text-emerald-400 font-bold">+{pointsEarned}</span>
                                            {form.isDoublePoints && <span className="text-[10px] bg-purple-500/20 text-purple-400 border border-purple-500/30 px-1.5 rounded font-bold">2×</span>}
                                        </div>
                                    ) : (
                                        <div className="flex items-center gap-1.5">
                                            <span className="text-slate-500 font-bold text-sm">+0</span>
                                            <span className="text-[10px] bg-red-500/15 text-red-400 border border-red-500/25 px-1.5 py-0.5 rounded font-medium">
                                                {!loyaltyOn ? 'Program off' : 'No pts for ' + form.fuelType}
                                            </span>
                                        </div>
                                    )}
                                </div>
                            </div>
                            <div className="text-right">
                                <p className="text-slate-400 text-xs mb-0.5">Total Payable</p>
                                <p className="text-3xl font-extrabold text-white">₹{Number(finalAmt).toLocaleString('en-IN')}</p>
                            </div>
                        </div>
                    </div>

                    {/* Footer */}
                    <div className="px-6 pb-5 flex gap-3 flex-shrink-0">
                        <button type="button" onClick={onClose}
                            className="flex-1 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-sm font-medium border border-slate-700 transition-colors">
                            Cancel
                        </button>
                        <button type="submit" disabled={saving}
                            className="flex-1 py-2.5 rounded-xl text-white text-sm font-semibold transition-all disabled:opacity-50 flex items-center justify-center gap-2 hover:opacity-90"
                            style={{ backgroundColor: themeColor }}>
                            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle className="w-4 h-4" />}
                            {editingTx ? 'Save Changes' : 'Complete Transaction'}
                        </button>
                    </div>
                </form>
            </motion.div>
        </motion.div>
    );
};

// ── Main Page ──────────────────────────────────────────────────
const Transactions = () => {
    const { user, pump } = useAuth();
    const { searchQuery } = useSearch();
    const themeColor = pump?.themeColor || '#15803d';
    const isAdmin    = user?.role === 'owner' || user?.role === 'staff';
    // Only show fuel types that this pump actually offers
    const pumpFuelTypes = pump?.fuelTypes?.length > 0 ? pump.fuelTypes : ['Petrol', 'Diesel', 'CNG'];

    const [transactions, setTransactions] = useState([]);
    const [total, setTotal]               = useState(0);
    const [page, setPage]                 = useState(1);
    const [loading, setLoading]           = useState(true);
    const [customers, setCustomers]       = useState([]);
    const [prices, setPrices]             = useState({});
    const [loyaltyConfig, setLoyaltyConfig] = useState(null); // fetched from settings
    const [staffList, setStaffList]       = useState([]);
    const [filterStaff, setFilterStaff]   = useState('all');

    const [modalOpen, setModalOpen]       = useState(false);
    const [editingTx, setEditingTx]       = useState(null);
    const [deleteTarget, setDeleteTarget] = useState(null);

    const [search, setSearch]             = useState('');
    const [filterFuel, setFilterFuel]     = useState('all');
    const [filterDate, setFilterDate]     = useState('all');
    const [customStartDate, setCustomStartDate] = useState('');
    const [customEndDate, setCustomEndDate]     = useState('');
    const [success, setSuccess]           = useState('');

    const LIMIT = 15;

    // ── Fetches ───────────────────────────────────────────────
    const fetchTransactions = useCallback(async () => {
        setLoading(true);
        try {
            if (isAdmin) {
                const params = { page, limit: LIMIT };
                if (filterStaff !== 'all') {
                    params.createdBy = filterStaff;
                }
                const { data } = await getAllTransactions(params);
                setTransactions(data.transactions || data);
                setTotal(data.total || 0);
            } else {
                const { data } = await getUserTransactions(user._id);
                setTransactions(Array.isArray(data) ? data : []);
                setTotal(Array.isArray(data) ? data.length : 0);
            }
        } catch { /**/ }
        finally { setLoading(false); }
    }, [page, isAdmin, user._id, filterStaff]);

    useEffect(() => { fetchTransactions(); }, [fetchTransactions]);

    useEffect(() => {
        setPage(1);
    }, [filterStaff]);

    useEffect(() => {
        if (!isAdmin) return;
        getCustomers({ limit: 200 }).then(({ data }) => setCustomers(data.customers || data)).catch(() => {});
        getPrices().then(({ data }) => {
            const m = {};
            data.forEach(p => { m[p.fuelType] = p.price; });
            setPrices(m);
        }).catch(() => {});
        // Fetch loyalty config so TransactionForm shows correct points preview
        getSettings().then(({ data }) => {
            setLoyaltyConfig(data.loyalty || { enabled: true, eligibleFuelTypes: [], pointsPerUnit: 100 });
        }).catch(() => {});
        // Fetch staff list for filters
        getStaff().then(({ data }) => {
            setStaffList(data || []);
        }).catch(() => {});
    }, [isAdmin]);

    const flash = (msg) => { setSuccess(msg); setTimeout(() => setSuccess(''), 3500); };

    // ── Save ──────────────────────────────────────────────────
    const handleSave = async (payload) => {
        if (editingTx) {
            await updateTransaction(editingTx._id, payload);
            flash('Transaction updated');
        } else {
            await apiAddTransaction(payload);
            flash('Transaction recorded!');
        }
        setPage(1);
        fetchTransactions();
    };

    // ── Delete ────────────────────────────────────────────────
    const handleDelete = async () => {
        if (!deleteTarget) return;
        try {
            await apiDeleteTransaction(deleteTarget);
            setTransactions(prev => prev.filter(t => t._id !== deleteTarget));
            setTotal(t => t - 1);
            flash('Transaction deleted · points reversed');
        } catch { /**/ }
        finally { setDeleteTarget(null); }
    };


    // ── Client-side filter ────────────────────────────────────
    const filtered = useMemo(() => {
        const q = (search || searchQuery).toLowerCase();
        
        // Define date bounds
        const now = new Date();
        const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        const startOfYesterday = new Date(startOfToday.getTime() - 24 * 60 * 60 * 1000);
        const startOfLast7Days = new Date(startOfToday.getTime() - 7 * 24 * 60 * 60 * 1000);
        const startOfLast30Days = new Date(startOfToday.getTime() - 30 * 24 * 60 * 60 * 1000);

        return transactions.filter(t => {
            const matchSearch = !q ||
                t.userId?.name?.toLowerCase().includes(q) ||
                t.userId?.email?.toLowerCase().includes(q) ||
                t.fuelType?.toLowerCase().includes(q) ||
                t.createdBy?.name?.toLowerCase().includes(q) ||
                String(t.amount).includes(q);
            const matchFuel = filterFuel === 'all' || t.fuelType === filterFuel;
            
            // Date Filter matching
            let matchDate = true;
            if (t.date) {
                const txDate = new Date(t.date);
                if (filterDate === 'today') {
                    matchDate = txDate >= startOfToday;
                } else if (filterDate === 'yesterday') {
                    matchDate = txDate >= startOfYesterday && txDate < startOfToday;
                } else if (filterDate === 'week') {
                    matchDate = txDate >= startOfLast7Days;
                } else if (filterDate === 'month') {
                    matchDate = txDate >= startOfLast30Days;
                } else if (filterDate === 'custom') {
                    const start = customStartDate ? new Date(customStartDate) : null;
                    if (start) start.setHours(0,0,0,0);
                    const end = customEndDate ? new Date(customEndDate) : null;
                    if (end) end.setHours(23,59,59,999);
                    
                    if (start && end) {
                        matchDate = txDate >= start && txDate <= end;
                    } else if (start) {
                        matchDate = txDate >= start;
                    } else if (end) {
                        matchDate = txDate <= end;
                    }
                }
            }

            return matchSearch && matchFuel && matchDate;
        });
    }, [transactions, search, searchQuery, filterFuel, filterDate, customStartDate, customEndDate]);

    // ── Quick stats from filtered list ────────────────────────
    const pageStats = useMemo(() => {
        const stats = {
            revenue: 0,
            liters: 0,
            points: 0,
            fuelBreakdown: {}
        };
        filtered.forEach(t => {
            stats.revenue += (t.amount || 0);
            stats.liters += (t.liters || 0);
            stats.points += (t.pointsEarned || 0);
            if (t.fuelType && t.liters > 0) {
                const fType = t.fuelType;
                stats.fuelBreakdown[fType] = (stats.fuelBreakdown[fType] || 0) + t.liters;
            }
        });
        return stats;
    }, [filtered]);

    const totalPages = Math.ceil(total / LIMIT);

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-white flex items-center gap-2">
                        <BarChart3 className="w-6 h-6 text-orange-400" /> Transactions
                    </h1>
                    <p className="text-slate-400 text-sm mt-1">
                        {total.toLocaleString('en-IN')} total records
                    </p>
                </div>
                <div className="flex gap-2">
                    <button onClick={fetchTransactions}
                        className="flex items-center gap-2 px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-sm border border-slate-700 transition-colors">
                        <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                    </button>
                    {isAdmin && (
                        <button onClick={() => { setEditingTx(null); setModalOpen(true); }}
                            className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-white text-sm font-semibold transition-all hover:opacity-90 shadow-lg"
                            style={{ backgroundColor: themeColor, boxShadow: `0 4px 15px ${themeColor}35` }}>
                            <Plus className="w-4 h-4" /> New Transaction
                        </button>
                    )}
                </div>
            </div>

            {/* Flash */}
            <AnimatePresence>
                {success && (
                    <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                        className="flex items-center gap-3 p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl">
                        <CheckCircle className="w-5 h-5 text-emerald-400 flex-shrink-0" />
                        <p className="text-emerald-400 text-sm font-medium">{success}</p>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Stats row (shown for admin) */}
            {isAdmin && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    {[
                        { label: 'Revenue (filtered)', value: `₹${pageStats.revenue.toLocaleString('en-IN')}`, icon: IndianRupee, color: themeColor },
                        { 
                            label: 'Fuel Dispensed',  
                            value: `${pageStats.liters.toFixed(1)} L`,              
                            icon: Droplet,      
                            color: '#3b82f6',
                            subtext: Object.entries(pageStats.fuelBreakdown)
                                .filter(([_, l]) => l > 0)
                                .map(([f, l]) => `${f}: ${l.toFixed(1)}L`)
                                .join(' · ')
                        },
                        { label: 'Points Awarded',  value: `+${pageStats.points.toLocaleString('en-IN')}`,  icon: Star,         color: '#f59e0b' },
                    ].map(s => (
                        <div key={s.label} className="bg-slate-900 border border-slate-800 rounded-2xl p-4 min-w-0" title={s.value}>
                            <div className="flex items-center gap-2 mb-1.5">
                                <s.icon className="w-4 h-4 flex-shrink-0" style={{ color: s.color }} />
                                <p className="text-slate-400 text-xs font-medium truncate">{s.label}</p>
                            </div>
                            <p className="text-white font-extrabold text-xl truncate">{s.value}</p>
                            {s.subtext && (
                                <p className="text-slate-500 text-xs mt-1.5 font-medium truncate" title={s.subtext}>
                                    {s.subtext}
                                </p>
                            )}
                        </div>
                    ))}
                </div>
            )}

            {/* Filters */}
            <div className="flex flex-col gap-4 bg-slate-900/40 border border-slate-800/60 p-4 rounded-2xl">
                <div className="flex flex-wrap gap-4 items-center justify-between">
                    <div className="flex flex-wrap gap-3 items-center flex-1 min-w-0 bg-transparent">
                        {/* Local search */}
                        <div className="relative flex-1 max-w-md min-w-[200px]">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                            <input value={search} onChange={e => setSearch(e.target.value)}
                                placeholder="Search customer, staff name, fuel type, amount…"
                                className="w-full bg-slate-900 border border-slate-800 text-white rounded-xl pl-9 pr-4 py-2.5 text-sm focus:outline-none focus:border-orange-500 transition-colors placeholder-slate-600"
                            />
                            {search && <button onClick={() => setSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2"><X className="w-4 h-4 text-slate-500 hover:text-white" /></button>}
                        </div>

                        {/* Fuel type filter */}
                        <div className="flex gap-1.5 flex-wrap">
                            {['all', ...pumpFuelTypes].map(f => (
                                <button key={f} onClick={() => setFilterFuel(f)}
                                    className={`px-3 py-2 rounded-xl text-xs font-medium transition-all border capitalize ${filterFuel === f ? 'text-white border-transparent' : 'text-slate-400 border-slate-800 bg-slate-900 hover:border-slate-700 hover:text-white'}`}
                                    style={filterFuel === f ? { backgroundColor: f === 'all' ? themeColor : FUEL_COLORS[f] || themeColor } : {}}>
                                    {f === 'all' ? 'All Fuels' : f}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>

                <div className="flex flex-col sm:flex-row sm:flex-wrap gap-4 items-start sm:items-center border-t border-slate-800/40 pt-3">
                    {/* Staff Filter dropdown */}
                    {isAdmin && staffList.length > 0 && (
                        <div className="flex items-center gap-2 w-full sm:w-auto">
                            <Filter className="w-4 h-4 text-slate-500 flex-shrink-0" />
                            <span className="text-xs text-slate-400 font-medium whitespace-nowrap">Operator:</span>
                            <select value={filterStaff} onChange={e => setFilterStaff(e.target.value)}
                                className="bg-slate-900 border border-slate-800 text-slate-300 rounded-xl px-3 py-2 text-xs font-medium focus:outline-none focus:border-orange-500 transition-all cursor-pointer hover:border-slate-750 w-full sm:w-auto flex-1 sm:flex-initial min-w-[160px] max-w-full sm:max-w-[240px] truncate">
                                <option value="all">All Operators / Staff</option>
                                {staffList.map(s => (
                                    <option key={s._id} value={s._id}>{s.name} ({s.email})</option>
                                ))}
                            </select>
                        </div>
                    )}

                    {/* Date filter dropdown */}
                    <div className="flex items-center gap-2 w-full sm:w-auto">
                        <Filter className="w-4 h-4 text-slate-500 flex-shrink-0 sm:hidden" />
                        <span className="text-xs text-slate-400 font-medium whitespace-nowrap">Date Range:</span>
                        <select value={filterDate} onChange={e => setFilterDate(e.target.value)}
                            className="bg-slate-900 border border-slate-800 text-slate-300 rounded-xl px-3 py-2 text-xs font-medium focus:outline-none focus:border-orange-500 transition-all cursor-pointer hover:border-slate-750 w-full sm:w-auto flex-1 sm:flex-initial min-w-[130px] max-w-full sm:max-w-[240px]">
                            <option value="all">All Dates</option>
                            <option value="today">Today</option>
                            <option value="yesterday">Yesterday</option>
                            <option value="week">Last 7 Days</option>
                            <option value="month">Last 30 Days</option>
                            <option value="custom">Custom Range</option>
                        </select>
                    </div>

                    {/* Custom range picker */}
                    {filterDate === 'custom' && (
                        <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap w-full sm:w-auto">
                            <input type="date" value={customStartDate} onChange={e => setCustomStartDate(e.target.value)}
                                className="bg-slate-900 border border-slate-800 text-slate-300 rounded-xl px-3 py-1.5 text-xs font-medium focus:outline-none focus:border-orange-500 transition-all cursor-pointer w-full sm:w-auto flex-1"
                            />
                            <span className="text-xs text-slate-500 font-medium">to</span>
                            <input type="date" value={customEndDate} onChange={e => setCustomEndDate(e.target.value)}
                                className="bg-slate-900 border border-slate-800 text-slate-300 rounded-xl px-3 py-1.5 text-xs font-medium focus:outline-none focus:border-orange-500 transition-all cursor-pointer w-full sm:w-auto flex-1"
                            />
                        </div>
                    )}
                </div>
            </div>

            {/* Table */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
                {loading ? (
                    <div className="flex items-center justify-center h-48">
                        <Loader2 className="w-8 h-8 animate-spin" style={{ color: themeColor }} />
                    </div>
                ) : (
                    <>
                        <TransactionTable
                            transactions={filtered}
                            showUser={isAdmin}
                            themeColor={themeColor}
                            user={user}
                            onEdit={(t) => { setEditingTx(t); setModalOpen(true); }}
                            onDelete={(id) => setDeleteTarget(id)}
                        />

                        {/* Pagination */}
                        {isAdmin && totalPages > 1 && (
                            <div className="flex items-center justify-between px-5 py-4 border-t border-slate-800">
                                <p className="text-slate-500 text-sm">
                                    Page {page} of {totalPages} · {total.toLocaleString('en-IN')} records
                                </p>
                                <div className="flex gap-2">
                                    <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}
                                        className="flex items-center gap-1 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-sm border border-slate-700 disabled:opacity-40 transition-colors">
                                        <ChevronLeft className="w-4 h-4" /> Prev
                                    </button>
                                    {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                                        const p = Math.max(1, Math.min(page - 2, totalPages - 4)) + i;
                                        return (
                                            <button key={p} onClick={() => setPage(p)}
                                                className={`w-8 h-8 rounded-xl text-sm font-medium transition-all ${page === p ? 'text-white' : 'text-slate-400 hover:text-white hover:bg-slate-700'}`}
                                                style={page === p ? { backgroundColor: themeColor } : {}}>
                                                {p}
                                            </button>
                                        );
                                    })}
                                    <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages}
                                        className="flex items-center gap-1 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-sm border border-slate-700 disabled:opacity-40 transition-colors">
                                        Next <ChevronRight className="w-4 h-4" />
                                    </button>
                                </div>
                            </div>
                        )}
                    </>
                )}
            </div>

            {/* Modals */}
            <AnimatePresence>
                {modalOpen && (
                    <TransactionForm
                        editingTx={editingTx}
                        customers={customers}
                        prices={prices}
                        themeColor={themeColor}
                        pumpFuelTypes={pumpFuelTypes}
                        loyaltyConfig={loyaltyConfig}
                        onClose={() => { setModalOpen(false); setEditingTx(null); }}
                        onSave={handleSave}
                    />
                )}
                {deleteTarget && (
                    <DeleteModal onConfirm={handleDelete} onClose={() => setDeleteTarget(null)} />
                )}
            </AnimatePresence>
        </div>
    );
};

export default Transactions;
