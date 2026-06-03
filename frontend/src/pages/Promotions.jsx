import { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { getPromotions, createPromotion, updatePromotion, deletePromotion } from '../api/transactions';
import {
    Megaphone, Plus, Calendar, Trash2, Edit3, X, Tag,
    Percent, Copy, CheckCircle, Search, Filter, Loader2,
    Clock, Zap, AlertTriangle, ToggleLeft, ToggleRight,
    IndianRupee, Fuel, RefreshCw, TrendingUp
} from 'lucide-react';

// ── Helpers ───────────────────────────────────────────────────
const today = () => new Date().toISOString().split('T')[0];

const promoStatus = (promo) => {
    const now   = new Date();
    const start = new Date(promo.startDate);
    const end   = new Date(promo.endDate);
    if (!promo.isActive)   return 'inactive';
    if (now < start)       return 'scheduled';
    if (now > end)         return 'expired';
    return 'active';
};

const STATUS_CFG = {
    active:    { label: 'Active',    bg: 'bg-emerald-500/10', text: 'text-emerald-400', border: 'border-emerald-500/20', dot: 'bg-emerald-400' },
    scheduled: { label: 'Scheduled', bg: 'bg-blue-500/10',    text: 'text-blue-400',    border: 'border-blue-500/20',    dot: 'bg-blue-400'    },
    expired:   { label: 'Expired',   bg: 'bg-slate-700',      text: 'text-slate-400',   border: 'border-slate-600',      dot: 'bg-slate-500'   },
    inactive:  { label: 'Inactive',  bg: 'bg-red-500/10',     text: 'text-red-400',     border: 'border-red-500/20',     dot: 'bg-red-400'     },
};


const daysLeft = (endDate) => {
    const diff = Math.ceil((new Date(endDate) - new Date()) / (1000 * 60 * 60 * 24));
    return diff;
};

const inputCls = 'w-full bg-slate-800 border border-slate-700 text-white rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-orange-500 transition-colors placeholder-slate-500';
const Label = ({ children }) => <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">{children}</label>;

// ── Delete Modal ──────────────────────────────────────────────
const DeleteModal = ({ promo, onConfirm, onClose }) => (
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
                <h3 className="text-white font-bold">Delete Promotion?</h3>
            </div>
            <p className="text-slate-400 text-sm mb-1">
                This will permanently remove <span className="text-white font-semibold">"{promo?.title}"</span>.
            </p>
            <p className="text-slate-500 text-xs mb-5">This action cannot be undone.</p>
            <div className="flex gap-3">
                <button onClick={onClose} className="flex-1 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-sm font-medium border border-slate-700 transition-colors">Cancel</button>
                <button onClick={onConfirm} className="flex-1 py-2.5 bg-red-500 hover:bg-red-400 text-white rounded-xl text-sm font-semibold transition-colors">Delete</button>
            </div>
        </motion.div>
    </motion.div>
);

// ── Create / Edit Modal ───────────────────────────────────────
const PromoModal = ({ editingPromo, onClose, onSave, themeColor, pumpFuelTypes = ['Petrol', 'Diesel', 'CNG'] }) => {
    const BLANK = {
        title: '', description: '', code: '',
        discountType: 'percentage', discountValue: '',
        startDate: today(), endDate: '', isActive: true,
        applicableFuelTypes: [], minTransactionAmount: ''
    };

    const [form, setForm]     = useState(editingPromo ? {
        ...editingPromo,
        startDate: editingPromo.startDate?.split('T')[0] || today(),
        endDate:   editingPromo.endDate?.split('T')[0]   || '',
        minTransactionAmount: editingPromo.minTransactionAmount || '',
        applicableFuelTypes:  editingPromo.applicableFuelTypes  || [],
    } : BLANK);
    const [saving, setSaving] = useState(false);
    const [error, setError]   = useState('');

    const set = (k, v) => setForm(p => ({ ...p, [k]: v }));

    const toggleFuel = (f) => {
        setForm(p => ({
            ...p,
            applicableFuelTypes: p.applicableFuelTypes.includes(f)
                ? p.applicableFuelTypes.filter(x => x !== f)
                : [...p.applicableFuelTypes, f]
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        if (!form.title.trim())       { setError('Title is required'); return; }
        if (!form.code.trim())        { setError('Promo code is required'); return; }
        if (!form.discountValue || Number(form.discountValue) <= 0) { setError('Discount value must be > 0'); return; }
        if (form.discountType === 'percentage' && Number(form.discountValue) > 100) { setError('Percentage cannot exceed 100'); return; }
        if (!form.endDate)            { setError('End date is required'); return; }
        if (form.endDate <= form.startDate) { setError('End date must be after start date'); return; }

        setSaving(true);
        try {
            const payload = { ...form, discountValue: Number(form.discountValue), minTransactionAmount: Number(form.minTransactionAmount) || 0 };
            await onSave(payload);
            onClose();
        } catch (err) {
            setError(err.response?.data?.message || err.message || 'Failed to save promotion');
        } finally { setSaving(false); }
    };

    return (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={onClose}>
            <motion.div initial={{ scale: 0.95, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.95, opacity: 0 }}
                onClick={e => e.stopPropagation()}
                className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-lg shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">

                {/* Header */}
                <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 flex-shrink-0">
                    <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-xl flex items-center justify-center" style={{ backgroundColor: themeColor + '20' }}>
                            <Megaphone className="w-4 h-4" style={{ color: themeColor }} />
                        </div>
                        <h3 className="text-white font-bold">{editingPromo ? 'Edit Promotion' : 'Create Promotion'}</h3>
                    </div>
                    <button onClick={onClose} className="p-1.5 text-slate-500 hover:text-white hover:bg-slate-800 rounded-lg transition-colors">
                        <X className="w-4 h-4" />
                    </button>
                </div>

                {/* Body */}
                <form onSubmit={handleSubmit} className="overflow-y-auto flex-1">
                    <div className="px-6 py-5 space-y-4">

                        <AnimatePresence>
                            {error && (
                                <motion.div initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                                    className="flex items-center gap-2 p-3 bg-red-500/10 border border-red-500/20 rounded-xl">
                                    <AlertTriangle className="w-4 h-4 text-red-400 flex-shrink-0" />
                                    <p className="text-red-400 text-sm">{error}</p>
                                </motion.div>
                            )}
                        </AnimatePresence>

                        {/* Title */}
                        <div>
                            <Label>Promotion Title *</Label>
                            <input className={inputCls} value={form.title} required onChange={e => set('title', e.target.value)} placeholder="Summer Petrol Offer" />
                        </div>

                        {/* Description */}
                        <div>
                            <Label>Description</Label>
                            <textarea rows={2} className={`${inputCls} resize-none`} value={form.description} onChange={e => set('description', e.target.value)} placeholder="Get 10% off on all Petrol purchases this summer!" />
                        </div>

                        {/* Code + Active */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div>
                                <Label>Promo Code *</Label>
                                <input className={`${inputCls} uppercase font-mono tracking-widest`}
                                    value={form.code} required
                                    onChange={e => set('code', e.target.value.toUpperCase())}
                                    placeholder="SUMMER25" />
                            </div>
                            <div>
                                <Label>Status</Label>
                                <button type="button" onClick={() => set('isActive', !form.isActive)}
                                    className={`w-full flex items-center gap-2 px-4 py-2.5 rounded-xl border text-sm font-medium transition-all ${form.isActive ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400' : 'bg-slate-800 border-slate-700 text-slate-400'}`}>
                                    {form.isActive ? <ToggleRight className="w-4 h-4" /> : <ToggleLeft className="w-4 h-4" />}
                                    {form.isActive ? 'Active' : 'Inactive'}
                                </button>
                            </div>
                        </div>

                        {/* Discount type + value */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div>
                                <Label>Discount Type *</Label>
                                <select className={inputCls} value={form.discountType} onChange={e => set('discountType', e.target.value)}>
                                    <option value="percentage">Percentage (%)</option>
                                    <option value="fixed">Fixed Amount (₹)</option>
                                </select>
                            </div>
                            <div>
                                <Label>Discount Value *</Label>
                                <div className="relative">
                                    {form.discountType === 'percentage'
                                        ? <Percent className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                                        : <IndianRupee className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                                    }
                                    <input type="number" min="0" step="0.01" className={`${inputCls} pl-9`}
                                        value={form.discountValue} required onChange={e => set('discountValue', e.target.value)}
                                        placeholder={form.discountType === 'percentage' ? '10' : '50'} />
                                </div>
                            </div>
                        </div>

                        {/* Dates */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div>
                                <Label>Start Date *</Label>
                                <input type="date" className={inputCls} value={form.startDate} required onChange={e => set('startDate', e.target.value)} />
                            </div>
                            <div>
                                <Label>End Date *</Label>
                                <input type="date" className={inputCls} value={form.endDate} required min={form.startDate} onChange={e => set('endDate', e.target.value)} />
                            </div>
                        </div>

                        {/* Min transaction */}
                        <div>
                            <Label>Minimum Purchase Amount (₹)</Label>
                            <div className="relative">
                                <IndianRupee className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                                <input type="number" min="0" className={`${inputCls} pl-9`}
                                    value={form.minTransactionAmount} onChange={e => set('minTransactionAmount', e.target.value)}
                                    placeholder="0 (no minimum)" />
                            </div>
                            <p className="text-slate-600 text-xs mt-1">Leave 0 for no minimum</p>
                        </div>

                        {/* Applicable fuel types */}
                        <div>
                            <Label>Applicable Fuel Types</Label>
                            <div className="flex flex-wrap gap-2 items-center">
                                <div className="flex flex-wrap gap-1.5">
                                    {pumpFuelTypes.map(f => (
                                        <button key={f} type="button" onClick={() => toggleFuel(f)}
                                            className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium border transition-all ${
                                                form.applicableFuelTypes.includes(f)
                                                    ? 'text-white border-transparent'
                                                    : 'bg-slate-800 border-slate-700 text-slate-400 hover:text-white'
                                            }`}
                                            style={form.applicableFuelTypes.includes(f) ? { backgroundColor: themeColor, borderColor: themeColor } : {}}>
                                            <Fuel className="w-3 h-3" /> {f}
                                        </button>
                                    ))}
                                </div>
                                {form.applicableFuelTypes.length === 0 && (
                                    <span className="text-slate-600 text-xs mt-0.5 sm:mt-0">(All fuel types if none selected)</span>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Footer */}
                    <div className="px-6 py-4 border-t border-slate-800 flex flex-col-reverse sm:flex-row gap-3 flex-shrink-0 bg-slate-900/50">
                        <button type="button" onClick={onClose}
                            className="flex-1 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-sm font-medium border border-slate-700 transition-colors">
                            Cancel
                        </button>
                        <button type="submit" disabled={saving}
                            className="flex-1 py-2.5 rounded-xl text-white text-sm font-semibold transition-all disabled:opacity-50 flex items-center justify-center gap-2 hover:opacity-90"
                            style={{ backgroundColor: themeColor }}>
                            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle className="w-4 h-4" />}
                            {editingPromo ? 'Save Changes' : 'Create Promotion'}
                        </button>
                    </div>
                </form>
            </motion.div>
        </motion.div>
    );
};

// ── Promo Card ────────────────────────────────────────────────
const PromoCard = ({ promo, onEdit, onDelete, onToggle, themeColor, isOwner }) => {
    const [copied, setCopied] = useState(false);
    const status = promoStatus(promo);
    const cfg    = STATUS_CFG[status];
    const days   = daysLeft(promo.endDate);

    const handleCopy = async (e) => {
        e.stopPropagation();
        await navigator.clipboard.writeText(promo.code);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <motion.div layout initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95 }}
            className={`bg-slate-900 border rounded-2xl overflow-hidden transition-all duration-200 hover:border-slate-700 group ${
                status === 'active' ? 'border-slate-700' : 'border-slate-800'
            }`}>

            {/* Top colour bar based on status */}
            <div className="h-1" style={{ backgroundColor: status === 'active' ? themeColor : status === 'scheduled' ? '#3b82f6' : '#475569' }} />

            <div className="p-5">
                {/* Header row */}
                <div className="flex items-start justify-between mb-3">
                    <div className="flex items-start gap-3 flex-1 min-w-0">
                        <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 mt-0.5"
                            style={{ backgroundColor: status === 'active' ? themeColor + '20' : '#1e293b' }}>
                            <Megaphone className="w-4 h-4" style={{ color: status === 'active' ? themeColor : '#64748b' }} />
                        </div>
                        <div className="min-w-0">
                            <h3 className="text-white font-bold text-sm leading-tight truncate">{promo.title}</h3>
                            {/* Promo code chip */}
                            <button onClick={handleCopy}
                                className="flex items-center gap-1.5 mt-1.5 bg-slate-800 hover:bg-slate-700 px-2.5 py-1 rounded-lg transition-colors group/copy">
                                <span className="font-mono text-xs font-bold" style={{ color: themeColor }}>{promo.code}</span>
                                {copied
                                    ? <CheckCircle className="w-3 h-3 text-emerald-400" />
                                    : <Copy className="w-3 h-3 text-slate-500 group-hover/copy:text-slate-300" />
                                }
                            </button>
                        </div>
                    </div>
                    {/* Status badge */}
                    <span className={`text-xs px-2.5 py-1 rounded-lg font-semibold border flex items-center gap-1.5 flex-shrink-0 ${cfg.bg} ${cfg.text} ${cfg.border}`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${cfg.dot} ${status === 'active' ? 'animate-pulse' : ''}`} />
                        {cfg.label}
                    </span>
                </div>

                {/* Description */}
                <p className="text-slate-400 text-xs mb-4 line-clamp-2 leading-relaxed">{promo.description}</p>

                {/* Discount */}
                <div className="flex items-center gap-2 mb-3">
                    <div className="flex items-center gap-1.5 bg-slate-800 px-3 py-1.5 rounded-xl">
                        {promo.discountType === 'percentage'
                            ? <Percent className="w-3.5 h-3.5" style={{ color: themeColor }} />
                            : <IndianRupee className="w-3.5 h-3.5" style={{ color: themeColor }} />
                        }
                        <span className="text-white font-bold text-sm">
                            {promo.discountValue}{promo.discountType === 'percentage' ? '% OFF' : ' OFF'}
                        </span>
                    </div>
                    {promo.minTransactionAmount > 0 && (
                        <span className="text-slate-500 text-xs">min ₹{promo.minTransactionAmount}</span>
                    )}
                </div>

                {/* Fuel types */}
                {promo.applicableFuelTypes?.length > 0 && (
                    <div className="flex gap-1.5 mb-3 flex-wrap">
                        {promo.applicableFuelTypes.map(f => (
                            <span key={f} className="text-[10px] px-2 py-0.5 bg-slate-800 text-slate-400 rounded-md border border-slate-700 flex items-center gap-1">
                                <Fuel className="w-2.5 h-2.5" /> {f}
                            </span>
                        ))}
                    </div>
                )}

                {/* Dates + days left */}
                <div className="flex items-center justify-between text-xs text-slate-500 mb-4">
                    <div className="flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        {new Date(promo.startDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })} →{' '}
                        {new Date(promo.endDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </div>
                    {status === 'active' && days >= 0 && (
                        <span className={`flex items-center gap-1 font-medium ${days <= 3 ? 'text-red-400' : days <= 7 ? 'text-yellow-400' : 'text-emerald-400'}`}>
                            <Clock className="w-3 h-3" />
                            {days === 0 ? 'Ends today' : `${days}d left`}
                        </span>
                    )}
                    {status === 'expired' && <span className="text-red-400 text-xs">Ended</span>}
                    {status === 'scheduled' && <span className="text-blue-400 text-xs">Starts in {Math.abs(days)}d</span>}
                </div>

                {/* Action row */}
                {isOwner && (
                    <div className="flex items-center justify-between pt-3 border-t border-slate-800">
                        <div className="flex gap-2">
                            <button onClick={() => onEdit(promo)}
                                className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-all">
                                <Edit3 className="w-3.5 h-3.5" /> Edit
                            </button>
                            <button onClick={() => onDelete(promo)}
                                className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-500 hover:text-red-400 hover:bg-red-400/10 rounded-lg transition-all">
                                <Trash2 className="w-3.5 h-3.5" /> Delete
                            </button>
                        </div>
                        {/* Quick toggle active */}
                        <button onClick={() => onToggle(promo)}
                            className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg transition-all border ${
                                promo.isActive
                                    ? 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20 hover:bg-emerald-500/20'
                                    : 'text-slate-400 bg-slate-800 border-slate-700 hover:text-white'
                            }`}>
                            {promo.isActive ? <ToggleRight className="w-3.5 h-3.5" /> : <ToggleLeft className="w-3.5 h-3.5 text-slate-400" />}
                            {promo.isActive ? 'On' : 'Off'}
                        </button>
                    </div>
                )}
            </div>
        </motion.div>
    );
};

// ── Main Page ─────────────────────────────────────────────────
const Promotions = () => {
    const { pump, isOwner } = useAuth();
    const themeColor = pump?.themeColor || '#15803d';

    const [promotions, setPromotions]   = useState([]);
    const [loading, setLoading]         = useState(true);
    const [modalOpen, setModalOpen]     = useState(false);
    const [editingPromo, setEditingPromo] = useState(null);
    const [deleteTarget, setDeleteTarget] = useState(null);
    const [search, setSearch]           = useState('');
    const [filterStatus, setFilterStatus] = useState('all');
    const [success, setSuccess]         = useState('');

    const fetchPromotions = async () => {
        setLoading(true);
        try {
            const { data } = await getPromotions();
            setPromotions(Array.isArray(data) ? data : []);
        } catch (e) { console.error(e); }
        finally { setLoading(false); }
    };

    useEffect(() => { fetchPromotions(); }, []);

    const flash = (msg) => { setSuccess(msg); setTimeout(() => setSuccess(''), 3000); };

    const handleSave = async (payload) => {
        if (editingPromo) {
            const { data } = await updatePromotion(editingPromo._id, payload);
            setPromotions(prev => prev.map(p => p._id === editingPromo._id ? data : p));
            flash('Promotion updated!');
        } else {
            const { data } = await createPromotion(payload);
            setPromotions(prev => [data, ...prev]);
            flash('Promotion created!');
        }
    };

    const handleDelete = async () => {
        if (!deleteTarget) return;
        try {
            await deletePromotion(deleteTarget._id);
            setPromotions(prev => prev.filter(p => p._id !== deleteTarget._id));
            flash('Promotion deleted');
        } catch (e) { console.error(e); }
        finally { setDeleteTarget(null); }
    };

    const handleToggle = async (promo) => {
        try {
            const { data } = await updatePromotion(promo._id, { ...promo, isActive: !promo.isActive });
            setPromotions(prev => prev.map(p => p._id === promo._id ? data : p));
        } catch (e) { console.error(e); }
    };

    const openCreate = () => { setEditingPromo(null); setModalOpen(true); };
    const openEdit   = (promo) => { setEditingPromo(promo); setModalOpen(true); };

    // ── Stats ────────────────────────────────────────────────
    const stats = useMemo(() => ({
        total:     promotions.length,
        active:    promotions.filter(p => promoStatus(p) === 'active').length,
        scheduled: promotions.filter(p => promoStatus(p) === 'scheduled').length,
        expired:   promotions.filter(p => promoStatus(p) === 'expired').length,
        inactive:  promotions.filter(p => promoStatus(p) === 'inactive').length,
    }), [promotions]);

    // ── Filter ───────────────────────────────────────────────
    const filtered = useMemo(() => promotions.filter(p => {
        const matchSearch = !search ||
            p.title.toLowerCase().includes(search.toLowerCase()) ||
            p.code.toLowerCase().includes(search.toLowerCase()) ||
            p.description?.toLowerCase().includes(search.toLowerCase());
        const matchStatus = filterStatus === 'all' || promoStatus(p) === filterStatus;
        return matchSearch && matchStatus;
    }), [promotions, search, filterStatus]);

    return (
        <div className="space-y-6">
            {/* ── Header ── */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-white flex items-center gap-2">
                        <Megaphone className="w-6 h-6 text-orange-400" />
                        Promotions
                    </h1>
                    <p className="text-slate-400 text-sm mt-1">Create and manage marketing offers for your customers</p>
                </div>
                <div className="flex gap-2">
                    <button onClick={fetchPromotions}
                        className="flex items-center gap-2 px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-sm border border-slate-700 transition-colors">
                        <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                    </button>
                    {isOwner && (
                        <button onClick={openCreate}
                            className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-white text-sm font-semibold transition-all hover:opacity-90 shadow-lg"
                            style={{ backgroundColor: themeColor, boxShadow: `0 4px 15px ${themeColor}35` }}>
                            <Plus className="w-4 h-4" /> Create Promotion
                        </button>
                    )}
                </div>
            </div>

            {/* ── Flash ── */}
            <AnimatePresence>
                {success && (
                    <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                        className="flex items-center gap-3 p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl">
                        <CheckCircle className="w-5 h-5 text-emerald-400 flex-shrink-0" />
                        <p className="text-emerald-400 text-sm font-medium">{success}</p>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* ── Stats bar ── */}
            {promotions.length > 0 && (
                <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                    {[
                        { label: 'Total',     value: stats.total,     icon: TrendingUp, color: '#94a3b8' },
                        { label: 'Active',    value: stats.active,    icon: Zap,        color: '#10b981' },
                        { label: 'Scheduled', value: stats.scheduled, icon: Clock,      color: '#3b82f6' },
                        { label: 'Expired',   value: stats.expired,   icon: Calendar,   color: '#64748b' },
                        { label: 'Inactive',  value: stats.inactive,  icon: ToggleLeft, color: '#ef4444' },
                    ].map(s => (
                        <button key={s.label}
                            onClick={() => setFilterStatus(filterStatus === s.label.toLowerCase() ? 'all' : s.label.toLowerCase())}
                            className={`bg-slate-900 border rounded-xl p-3 text-center transition-all ${
                                filterStatus === s.label.toLowerCase() ? 'border-transparent' : 'border-slate-800 hover:border-slate-700'
                            }`}
                            style={filterStatus === s.label.toLowerCase() ? { borderColor: s.color, backgroundColor: s.color + '10' } : {}}>
                            <p className="text-2xl font-extrabold text-white">{s.value}</p>
                            <p className="text-xs mt-0.5" style={{ color: s.color }}>{s.label}</p>
                        </button>
                    ))}
                </div>
            )}

            {/* ── Filters ── */}
            <div className="flex flex-wrap gap-3 items-center">
                <div className="relative flex-1 min-w-[200px]">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                    <input value={search} onChange={e => setSearch(e.target.value)}
                        placeholder="Search by title, code, or description…"
                        className="w-full bg-slate-900 border border-slate-800 text-white rounded-xl pl-9 pr-4 py-2.5 text-sm focus:outline-none focus:border-orange-500 transition-colors placeholder-slate-600"
                    />
                    {search && <button onClick={() => setSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2"><X className="w-4 h-4 text-slate-500 hover:text-white" /></button>}
                </div>
                <div className="flex flex-wrap gap-1.5">
                    {['all', 'active', 'scheduled', 'expired', 'inactive'].map(s => (
                        <button key={s} onClick={() => setFilterStatus(s)}
                            className={`px-3 py-2 rounded-xl text-xs font-semibold transition-all border capitalize ${
                                filterStatus === s ? 'text-white border-transparent' : 'text-slate-400 border-slate-800 bg-slate-900 hover:border-slate-700 hover:text-white'
                            }`}
                            style={filterStatus === s ? { backgroundColor: themeColor, borderColor: themeColor } : {}}>
                            {s === 'all' ? 'All' : s}
                        </button>
                    ))}
                </div>
            </div>

            {/* ── Cards ── */}
            {loading ? (
                <div className="flex items-center justify-center h-48">
                    <Loader2 className="w-8 h-8 animate-spin" style={{ color: themeColor }} />
                </div>
            ) : filtered.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-48 text-slate-600 border border-dashed border-slate-800 rounded-2xl">
                    <Megaphone className="w-12 h-12 mb-3" />
                    <p className="text-white font-medium mb-1">
                        {promotions.length === 0 ? 'No promotions yet' : 'No promotions match your filters'}
                    </p>
                    <p className="text-sm">
                        {promotions.length === 0
                            ? 'Create your first promotion to attract more customers'
                            : 'Try adjusting your search or filter'}
                    </p>
                    {promotions.length === 0 && isOwner && (
                        <button onClick={openCreate}
                            className="mt-4 flex items-center gap-2 px-4 py-2 rounded-xl text-white text-sm font-medium hover:opacity-90"
                            style={{ backgroundColor: themeColor }}>
                            <Plus className="w-4 h-4" /> Create First Promotion
                        </button>
                    )}
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    <AnimatePresence>
                        {filtered.map(promo => (
                            <PromoCard key={promo._id} promo={promo} themeColor={themeColor} isOwner={isOwner}
                                onEdit={openEdit} onDelete={setDeleteTarget} onToggle={handleToggle} />
                        ))}
                    </AnimatePresence>
                </div>
            )}

            {/* ── Modals ── */}
            <AnimatePresence>
                {modalOpen && (
                    <PromoModal editingPromo={editingPromo} onClose={() => setModalOpen(false)}
                        onSave={handleSave} themeColor={themeColor}
                        pumpFuelTypes={pump?.fuelTypes?.length > 0 ? pump.fuelTypes : ['Petrol', 'Diesel', 'CNG']} />
                )}
                {deleteTarget && (
                    <DeleteModal promo={deleteTarget} onConfirm={handleDelete} onClose={() => setDeleteTarget(null)} />
                )}
            </AnimatePresence>
        </div>
    );
};

export default Promotions;
