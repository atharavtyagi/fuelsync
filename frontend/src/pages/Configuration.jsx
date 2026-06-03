import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { getSettings, updateSettings, getPrices, updatePrice } from '../api/transactions';
import api from '../api/index';
import {
    Save, Settings, Bell, Fuel, CheckCircle, Loader2,
    AlertTriangle, Edit3, Clock, IndianRupee, TrendingUp,
    TrendingDown, Palette, Building2, X, RotateCcw,
    Shield, Zap, Gift, Star
} from 'lucide-react';

// ── Shared helpers ────────────────────────────────────────────
const FUEL_CFG = {
    Petrol:            { color: '#15803d', bg: 'bg-green-700/10',   border: 'border-green-700/20',   dot: 'bg-green-600'   },
    'Premium Petrol':  { color: '#ef4444', bg: 'bg-red-500/10',     border: 'border-red-500/20',     dot: 'bg-red-400'     },
    Premium:           { color: '#ef4444', bg: 'bg-red-500/10',     border: 'border-red-500/20',     dot: 'bg-red-400'     },
    Diesel:            { color: '#1e40af', bg: 'bg-blue-800/10',    border: 'border-blue-800/20',    dot: 'bg-blue-700'    },
    CNG:               { color: '#eab308', bg: 'bg-yellow-500/10',  border: 'border-yellow-500/20',  dot: 'bg-yellow-400'  },
    LPG:               { color: '#4ade80', bg: 'bg-green-400/10',   border: 'border-green-400/20',   dot: 'bg-green-300'   },
    rpg:               { color: '#4ade80', bg: 'bg-green-400/10',   border: 'border-green-400/20',   dot: 'bg-green-300'   },
    RPG:               { color: '#4ade80', bg: 'bg-green-400/10',   border: 'border-green-400/20',   dot: 'bg-green-300'   },
    'EV Charging':     { color: '#22c55e', bg: 'bg-green-500/10',   border: 'border-green-500/20',   dot: 'bg-green-400'   },
    EV:                { color: '#22c55e', bg: 'bg-green-500/10',   border: 'border-green-500/20',   dot: 'bg-green-400'   },
    ev:                { color: '#22c55e', bg: 'bg-green-500/10',   border: 'border-green-500/20',   dot: 'bg-green-400'   },
};

const THEME_COLORS = [
    { label: 'Dark Green',value: '#15803d' },
    { label: 'Blue',      value: '#3b82f6' },
    { label: 'Purple',    value: '#8b5cf6' },
    { label: 'Green',     value: '#10b981' },
    { label: 'Rose',      value: '#f43f5e' },
    { label: 'Amber',     value: '#f59e0b' },
    { label: 'Cyan',      value: '#06b6d4' },
    { label: 'Indigo',    value: '#6366f1' },
    { label: 'Orange',    value: '#f97316' },
];

const inputCls = 'w-full bg-slate-800 border border-slate-700 text-white rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-orange-500 transition-colors placeholder-slate-500';

const Label = ({ children }) => (
    <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">{children}</label>
);

const Toggle = ({ label, desc, value, onChange }) => (
    <div className="flex items-center justify-between py-3.5 border-b border-slate-800/50 last:border-0">
        <div>
            <p className="text-white text-sm font-medium">{label}</p>
            {desc && <p className="text-slate-500 text-xs mt-0.5">{desc}</p>}
        </div>
        <button type="button" onClick={() => onChange(!value)}
            className={`w-11 h-6 rounded-full relative transition-all flex-shrink-0 ${value ? 'bg-orange-500' : 'bg-slate-700'}`}>
            <div className={`w-4 h-4 bg-white rounded-full absolute top-1 shadow-md transition-all duration-200 ${value ? 'right-1' : 'left-1'}`} />
        </button>
    </div>
);

const SaveBar = ({ dirty, saving, onSave, onReset, savedMsg }) => (
    <AnimatePresence>
        {(dirty || savedMsg) && (
            <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                className="flex items-center justify-between p-4 bg-slate-800 border border-slate-700 rounded-2xl">
                {savedMsg
                    ? <span className="flex items-center gap-2 text-emerald-400 text-sm font-medium"><CheckCircle className="w-4 h-4" /> {savedMsg}</span>
                    : <span className="text-slate-400 text-sm">You have unsaved changes</span>
                }
                {dirty && (
                    <div className="flex gap-2">
                        <button onClick={onReset} className="px-4 py-2 text-slate-400 hover:text-white text-sm rounded-xl hover:bg-slate-700 transition-colors flex items-center gap-1.5">
                            <RotateCcw className="w-3.5 h-3.5" /> Reset
                        </button>
                        <button onClick={onSave} disabled={saving}
                            className="flex items-center gap-2 px-5 py-2 bg-orange-500 hover:bg-orange-400 text-white rounded-xl text-sm font-semibold transition-all disabled:opacity-50">
                            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                            Save Changes
                        </button>
                    </div>
                )}
            </motion.div>
        )}
    </AnimatePresence>
);

// ── ① FUEL PRICES TAB ────────────────────────────────────────────
function FuelPricesTab({ themeColor, pumpFuelTypes = ['Petrol', 'Diesel', 'CNG'] }) {
    const { isOwner } = useAuth();
    const [prices, setPrices]     = useState([]);
    const [loading, setLoading]   = useState(true);
    const [editing, setEditing]   = useState(null);
    const [newPrice, setNewPrice] = useState('');
    const [saving, setSaving]     = useState(false);
    const [success, setSuccess]   = useState('');
    const [error, setError]       = useState('');

    const fetchPrices = useCallback(async () => {
        setLoading(true);
        try {
            const { data } = await getPrices();
            setPrices(Array.isArray(data) ? data : (data.prices || []));
        } catch { /* ignore */ }
        finally { setLoading(false); }
    }, []);

    useEffect(() => { fetchPrices(); }, [fetchPrices]);

    const handleSave = async () => {
        if (!newPrice || isNaN(newPrice) || Number(newPrice) <= 0) {
            setError('Enter a valid price greater than 0');
            return;
        }
        setSaving(true);
        try {
            await updatePrice({ fuelType: editing.fuelType, price: Number(newPrice) });
            setSuccess(`${editing.fuelType} price updated to ₹${Number(newPrice).toFixed(2)}/L`);
            setEditing(null);
            fetchPrices();
            setTimeout(() => setSuccess(''), 3500);
        } catch (e) {
            setError(e.response?.data?.message || 'Failed to update price');
        } finally { setSaving(false); }
    };

    // Show only the fuel types configured for this pump
    // If prices already exist from DB, filter to pump's fuels; otherwise show pump's fuels with null price
    const displayFuels = pumpFuelTypes.map(ft => {
        const found = prices.find(p => p.fuelType === ft);
        return found || { fuelType: ft, price: null };
    });

    return (
        <div className="space-y-5">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-lg font-bold text-white">Fuel Price Management</h2>
                    <p className="text-slate-400 text-sm mt-0.5">
                        {isOwner ? 'Set live prices for each fuel type at your pump' : 'View live prices for each fuel type at your pump'}
                    </p>
                </div>
                <button onClick={fetchPrices}
                    className="flex items-center gap-2 px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-sm border border-slate-700 transition-colors">
                    <Loader2 className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} /> Refresh
                </button>
            </div>

            <AnimatePresence>
                {success && (
                    <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                        className="flex items-center gap-3 p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl">
                        <CheckCircle className="w-5 h-5 text-emerald-400 flex-shrink-0" />
                        <p className="text-emerald-400 text-sm font-medium">{success}</p>
                    </motion.div>
                )}
            </AnimatePresence>

            {loading ? (
                <div className="flex justify-center items-center h-40">
                    <Loader2 className="w-8 h-8 animate-spin text-orange-500" />
                </div>
            ) : (
                <>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        {displayFuels.map(fuel => {
                            const cfg = FUEL_CONFIG[fuel.fuelType] || FUEL_CONFIG.Petrol;
                            const isEdit = editing?.fuelType === fuel.fuelType;
                            return (
                                <motion.div key={fuel.fuelType} layout
                                    className={`bg-slate-900 rounded-2xl border-2 p-5 transition-all duration-200 ${isEdit ? 'border-orange-500/50' : 'border-slate-800 hover:border-slate-700'}`}>
                                    {/* Header */}
                                    <div className="flex items-center justify-between mb-4">
                                        <div className="flex items-center gap-2">
                                            <div className={`w-8 h-8 rounded-xl flex items-center justify-center ${cfg.bg} border ${cfg.border}`}>
                                                <Fuel className="w-4 h-4" style={{ color: cfg.color }} />
                                            </div>
                                            <div>
                                                <p className="text-white font-semibold text-sm">{fuel.fuelType}</p>
                                                <div className="flex items-center gap-1">
                                                    <span className={`w-1.5 h-1.5 rounded-full ${cfg.dot} animate-pulse`} />
                                                    <span className="text-xs text-slate-500">Live price</span>
                                                </div>
                                            </div>
                                        </div>
                                        {!isEdit && isOwner && (
                                            <button onClick={() => { setEditing(fuel); setNewPrice(fuel.price?.toString() || ''); setError(''); }}
                                                className="p-1.5 rounded-xl hover:bg-slate-800 text-slate-500 hover:text-white transition-all">
                                                <Edit3 className="w-4 h-4" />
                                            </button>
                                        )}
                                    </div>

                                    {!isEdit ? (
                                        <div>
                                            <p className="text-3xl font-extrabold text-white">
                                                {fuel.price ? `₹${Number(fuel.price).toFixed(2)}` : '—'}
                                            </p>
                                            <p className="text-slate-500 text-xs mt-0.5">per litre</p>
                                            {fuel.updatedAt && (
                                                <div className="flex items-center gap-1 mt-2.5 text-slate-600 text-xs">
                                                    <Clock className="w-3 h-3" />
                                                    {new Date(fuel.updatedAt).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}
                                                </div>
                                            )}
                                            {isOwner && (
                                                <button onClick={() => { setEditing(fuel); setNewPrice(fuel.price?.toString() || ''); setError(''); }}
                                                    className="mt-3 w-full py-2 rounded-xl border text-sm font-medium transition-all hover:opacity-90"
                                                    style={{ borderColor: cfg.color + '50', color: cfg.color, backgroundColor: cfg.color + '10' }}>
                                                    Update Price
                                                </button>
                                            )}
                                        </div>
                                    ) : (
                                        <div className="space-y-3">
                                            <div>
                                                <label className="text-xs text-slate-400 font-medium block mb-1.5">New price per litre (₹)</label>
                                                <div className="relative">
                                                    <IndianRupee className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                                                    <input type="number" step="0.01" min="0" autoFocus
                                                        value={newPrice}
                                                        onChange={e => { setNewPrice(e.target.value); setError(''); }}
                                                        onKeyDown={e => { if (e.key === 'Enter') handleSave(); if (e.key === 'Escape') setEditing(null); }}
                                                        placeholder={fuel.price?.toString() || '0.00'}
                                                        className="w-full bg-slate-800 border border-orange-500/50 text-white rounded-xl pl-9 pr-4 py-2.5 text-sm focus:outline-none focus:border-orange-500"
                                                    />
                                                </div>
                                                {error && <p className="text-red-400 text-xs mt-1">{error}</p>}
                                                {fuel.price && newPrice && Number(newPrice) !== fuel.price && (
                                                    <div className={`flex items-center gap-1 mt-1.5 text-xs font-medium ${Number(newPrice) > fuel.price ? 'text-red-400' : 'text-emerald-400'}`}>
                                                        {Number(newPrice) > fuel.price
                                                            ? <><TrendingUp className="w-3 h-3" /> +₹{(Number(newPrice) - fuel.price).toFixed(2)} increase</>
                                                            : <><TrendingDown className="w-3 h-3" /> -₹{(fuel.price - Number(newPrice)).toFixed(2)} decrease</>
                                                        }
                                                    </div>
                                                )}
                                            </div>
                                            <div className="flex gap-2">
                                                <button onClick={() => { setEditing(null); setError(''); }}
                                                    className="flex-1 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-sm font-medium border border-slate-700 transition-colors">
                                                    Cancel
                                                </button>
                                                <button onClick={handleSave} disabled={saving}
                                                    className="flex-1 py-2 rounded-xl text-white text-sm font-semibold transition-all disabled:opacity-50 flex items-center justify-center gap-1.5 hover:opacity-90"
                                                    style={{ backgroundColor: cfg.color }}>
                                                    {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <><Save className="w-3.5 h-3.5" /> Save</>}
                                                </button>
                                            </div>
                                        </div>
                                    )}
                                </motion.div>
                            );
                        })}
                    </div>

                    {isOwner && (
                        <div className="p-4 bg-slate-900 border border-slate-800 rounded-2xl flex items-start gap-3">
                            <AlertTriangle className="w-4 h-4 text-yellow-400 flex-shrink-0 mt-0.5" />
                            <div>
                                <p className="text-white text-sm font-medium">Price changes take effect immediately</p>
                                <p className="text-slate-400 text-xs mt-0.5">New transactions use the updated price. Existing transactions are not affected. All changes are logged for audit purposes.</p>
                            </div>
                        </div>
                    )}
                </>
            )}
        </div>
    );
}

// ── ② PUMP BRANDING TAB ───────────────────────────────────────
function BrandingTab({ themeColor }) {
    const { pump } = useAuth();
    const [form, setForm]         = useState({ name: '', phone: '', address: '', themeColor: themeColor });
    const [original, setOriginal] = useState(null);
    const [saving, setSaving]     = useState(false);
    const [savedMsg, setSavedMsg] = useState('');
    const [loading, setLoading]   = useState(true);

    useEffect(() => {
        const load = async () => {
            try {
                const { data } = await api.get('/pump/me');
                const init = { name: data.name || '', phone: data.phone || '', address: data.address || '', themeColor: data.themeColor || '#15803d' };
                setForm(init);
                setOriginal(init);
            } catch { /* use pump context */ }
            finally { setLoading(false); }
        };
        load();
    }, []);

    const dirty = original && JSON.stringify(form) !== JSON.stringify(original);

    const handleSave = async () => {
        setSaving(true);
        try {
            await api.put('/pump/me', form);
            setOriginal({ ...form });
            setSavedMsg('Pump details updated successfully!');
            setTimeout(() => setSavedMsg(''), 3500);
        } catch (e) {
            console.error(e);
        } finally { setSaving(false); }
    };

    if (loading) return <div className="flex justify-center h-40 items-center"><Loader2 className="w-8 h-8 animate-spin text-orange-500" /></div>;

    return (
        <div className="space-y-5">
            <div>
                <h2 className="text-lg font-bold text-white">Pump Branding</h2>
                <p className="text-slate-400 text-sm mt-0.5">Update your pump's public details and visual identity</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {/* Pump Name */}
                <div>
                    <Label>Pump Name</Label>
                    <div className="relative">
                        <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                        <input className={`${inputCls} pl-10`} value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} placeholder="HP Fuels Laxmi Nagar" />
                    </div>
                </div>

                {/* Phone */}
                <div>
                    <Label>Contact Phone</Label>
                    <input className={inputCls} value={form.phone} onChange={e => setForm(p => ({ ...p, phone: e.target.value }))} placeholder="+91 98765 43210" type="tel" />
                </div>

                {/* Address */}
                <div className="md:col-span-2">
                    <Label>Pump Address</Label>
                    <input className={inputCls} value={form.address} onChange={e => setForm(p => ({ ...p, address: e.target.value }))} placeholder="Shop No. 5, Main Market, City, State - 110001" />
                </div>
            </div>

            {/* Theme colour picker */}
            <div>
                <Label>Theme Colour</Label>
                {pump?.companyName && pump.companyName !== 'Other' ? (
                    <div className="p-4 bg-slate-800/50 rounded-xl border border-slate-700/50 flex items-center justify-between">
                        <div>
                            <p className="text-white text-sm font-medium">Locked to Brand Color</p>
                            <p className="text-slate-400 text-xs mt-0.5">Your theme color is managed automatically based on your oil company brand.</p>
                        </div>
                        <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold text-white" style={{ backgroundColor: form.themeColor }}>
                            <div className="w-2 h-2 rounded-full bg-white animate-pulse" />
                            {pump.companyName}
                        </div>
                    </div>
                ) : (
                    <>
                        <p className="text-slate-500 text-xs mb-3">This colour is used across the sidebar, buttons, and UI accents for your pump.</p>
                        <div className="flex flex-wrap gap-3">
                            {THEME_COLORS.map(tc => (
                                <button key={tc.value} type="button" onClick={() => setForm(p => ({ ...p, themeColor: tc.value }))}
                                    className="relative w-9 h-9 rounded-xl border-2 transition-all hover:scale-110"
                                    style={{ backgroundColor: tc.value, borderColor: form.themeColor === tc.value ? '#fff' : 'transparent' }}
                                    title={tc.label}>
                                    {form.themeColor === tc.value && (
                                        <CheckCircle className="w-4 h-4 text-white absolute inset-0 m-auto drop-shadow" />
                                    )}
                                </button>
                            ))}
                            {/* Custom hex */}
                            <div className="flex items-center gap-2">
                                <input type="color" value={form.themeColor} onChange={e => setForm(p => ({ ...p, themeColor: e.target.value }))}
                                    className="w-9 h-9 rounded-xl cursor-pointer border-0 bg-transparent" title="Custom colour" />
                                <span className="text-slate-400 text-xs font-mono">{form.themeColor}</span>
                            </div>
                        </div>
                    </>
                )}

                {/* Preview */}
                <div className="mt-4 p-4 bg-slate-800 rounded-2xl flex items-center gap-4">
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-bold text-lg"
                        style={{ backgroundColor: form.themeColor }}>
                        {form.name?.charAt(0) || 'P'}
                    </div>
                    <div>
                        <p className="text-white font-semibold text-sm">{form.name || 'Your Pump Name'}</p>
                        <div className="flex items-center gap-2 mt-1">
                            <span className="text-xs px-2 py-0.5 rounded-md font-medium text-white" style={{ backgroundColor: form.themeColor }}>
                                Standard
                            </span>
                            <span className="text-slate-400 text-xs">Sidebar preview</span>
                        </div>
                    </div>
                </div>
            </div>

            <SaveBar dirty={dirty} saving={saving} onSave={handleSave}
                onReset={() => setForm({ ...original })} savedMsg={savedMsg} />
        </div>
    );
}

// ── ③ GENERAL / LOYALTY SETTINGS TAB ────────────────────────────
function GeneralTab({ themeColor, pumpFuelTypes = ['Petrol', 'Diesel', 'CNG'] }) {
    const BLANK_GENERAL = { appName: '', currency: '₹', pointsPerUnit: 100, timezone: 'Asia/Kolkata (IST)', dailyRevenueGoal: 10000 };
    const BLANK_LOYALTY = { enabled: true, eligibleFuelTypes: [], pointsPerUnit: 100, fuelRates: {}, pointsSystemType: 'currency', pointsPerLitre: 1, fuelRatesVolume: {}, referralBonusPoints: 500, referralMinLiters: 0, referralMinAmount: 0 };

    const [form, setForm]       = useState({ general: BLANK_GENERAL, loyalty: BLANK_LOYALTY });
    const [original, setOriginal] = useState(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving]   = useState(false);
    const [savedMsg, setSavedMsg] = useState('');

    useEffect(() => {
        const load = async () => {
            try {
                const { data } = await getSettings();
                const init = {
                    general: {
                        appName:       data.general?.appName       || '',
                        currency:      data.general?.currency      || '₹',
                        pointsPerUnit: data.general?.pointsPerUnit ?? 100,
                        timezone:      data.general?.timezone      || 'Asia/Kolkata (IST)',
                        dailyRevenueGoal: data.general?.dailyRevenueGoal ?? 10000,
                    },
                    loyalty: {
                        enabled:           data.loyalty?.enabled           !== false,
                        eligibleFuelTypes: data.loyalty?.eligibleFuelTypes || [],
                        pointsPerUnit:     data.loyalty?.pointsPerUnit     ?? 100,
                        fuelRates:         data.loyalty?.fuelRates         || {},
                        pointsSystemType:  data.loyalty?.pointsSystemType  || 'currency',
                        pointsPerLitre:    data.loyalty?.pointsPerLitre    ?? 1,
                        fuelRatesVolume:   data.loyalty?.fuelRatesVolume   || {},
                        referralBonusPoints: data.loyalty?.referralBonusPoints ?? 500,
                        referralMinLiters: data.loyalty?.referralMinLiters ?? 0,
                        referralMinAmount: data.loyalty?.referralMinAmount ?? 0,
                    },
                };
                setForm(init);
                setOriginal(JSON.parse(JSON.stringify(init)));
            } catch { /**/ }
            finally { setLoading(false); }
        };
        load();
    }, []);

    const dirty = original && JSON.stringify(form) !== JSON.stringify(original);
    const updG  = (field, val) => setForm(p => ({ ...p, general: { ...p.general, [field]: val } }));
    const updL  = (field, val) => setForm(p => ({ ...p, loyalty: { ...p.loyalty, [field]: val } }));

    const updFuelRate = (fuel, val) => {
        setForm(p => {
            const rates = { ...(p.loyalty.fuelRates || {}) };
            if (val === '') {
                delete rates[fuel];
            } else {
                rates[fuel] = val;
            }
            return {
                ...p,
                loyalty: {
                    ...p.loyalty,
                    fuelRates: rates
                }
            };
        });
    };

    const updFuelRateVolume = (fuel, val) => {
        setForm(p => {
            const rates = { ...(p.loyalty.fuelRatesVolume || {}) };
            if (val === '') {
                delete rates[fuel];
            } else {
                rates[fuel] = val;
            }
            return {
                ...p,
                loyalty: {
                    ...p.loyalty,
                    fuelRatesVolume: rates
                }
            };
        });
    };

    const toggleFuelEligibility = (fuel) => {
        const cur = form.loyalty.eligibleFuelTypes;
        updL('eligibleFuelTypes', cur.includes(fuel) ? cur.filter(f => f !== fuel) : [...cur, fuel]);
    };

    const handleSave = async () => {
        setSaving(true);
        try {
            const cleanedRates = {};
            if (form.loyalty.fuelRates) {
                Object.entries(form.loyalty.fuelRates).forEach(([fuel, val]) => {
                    if (val !== '' && val !== null && val !== undefined) {
                        cleanedRates[fuel] = Number(val);
                    }
                });
            }
            const cleanedRatesVolume = {};
            if (form.loyalty.fuelRatesVolume) {
                Object.entries(form.loyalty.fuelRatesVolume).forEach(([fuel, val]) => {
                    if (val !== '' && val !== null && val !== undefined) {
                        cleanedRatesVolume[fuel] = Number(val);
                    }
                });
            }
            const payload = {
                general: form.general,
                loyalty: {
                    ...form.loyalty,
                    fuelRates: cleanedRates,
                    fuelRatesVolume: cleanedRatesVolume
                }
            };
            await updateSettings(payload);
            setOriginal(JSON.parse(JSON.stringify(form)));
            setSavedMsg('Settings saved!');
            setTimeout(() => setSavedMsg(''), 3500);
        } catch (e) { console.error(e); }
        finally { setSaving(false); }
    };

    // Which fuels actually earn points right now (for preview)
    const ppu         = form.loyalty.pointsPerUnit || 100;
    const activeFuels = form.loyalty.enabled
        ? (form.loyalty.eligibleFuelTypes.length === 0 ? pumpFuelTypes : form.loyalty.eligibleFuelTypes)
        : [];

    if (loading) return <div className="flex justify-center h-40 items-center"><Loader2 className="w-8 h-8 animate-spin text-orange-500" /></div>;

    return (
        <div className="space-y-6 max-w-2xl">
            <div>
                <h2 className="text-lg font-bold text-white">General Settings</h2>
                <p className="text-slate-400 text-sm mt-0.5">Configure loyalty, currency, and regional preferences</p>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-5">
                <div>
                    <Label>Display Name</Label>
                    <input className={inputCls} value={form.general.appName} onChange={e => updG('appName', e.target.value)} placeholder="FuelSync" />
                    <p className="text-slate-500 text-xs mt-1">Shown in customer-facing pages and emails</p>
                </div>

                <div>
                    <Label>Currency Symbol</Label>
                    <input className={inputCls} value={form.general.currency} onChange={e => updG('currency', e.target.value)} placeholder="₹" maxLength={3} />
                </div>

                <div>
                    <Label>Daily Revenue Goal</Label>
                    <div className="relative">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 text-sm font-medium">{form.general.currency}</span>
                        <input type="number" min={0} step={100}
                            className={`${inputCls} pl-8`}
                            value={form.general.dailyRevenueGoal}
                            onChange={e => updG('dailyRevenueGoal', Number(e.target.value) || 0)}
                            placeholder="10000" />
                    </div>
                    <p className="text-slate-500 text-xs mt-1">Set the daily target sales amount shown on your owner dashboard goal progress card</p>
                </div>

                {/* Master loyalty toggle */}
                <div className="flex items-center justify-between p-4 bg-slate-800 border border-slate-700 rounded-xl">
                    <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-orange-500/10 flex items-center justify-center">
                            <Gift className="w-4 h-4 text-orange-400" />
                        </div>
                        <div>
                            <p className="text-white text-sm font-semibold">Loyalty Points Program</p>
                            <p className="text-slate-500 text-xs mt-0.5">Master switch — enable or disable points earning for all customers</p>
                        </div>
                    </div>
                    <button type="button" onClick={() => updL('enabled', !form.loyalty.enabled)}
                        className={`w-12 h-6 rounded-full relative transition-all flex-shrink-0 ${form.loyalty.enabled ? '' : 'bg-slate-700'}`}
                        style={form.loyalty.enabled ? { backgroundColor: themeColor } : {}}>
                        <div className={`w-4 h-4 bg-white rounded-full absolute top-1 shadow-md transition-all duration-200 ${form.loyalty.enabled ? 'right-1' : 'left-1'}`} />
                    </button>
                </div>

                {/* Per-fuel-type eligibility & configurations — only shown when loyalty is on */}
                {form.loyalty.enabled && (
                    <div className="space-y-6">
                        {/* Points calculation mode selection */}
                        <div className="pt-2 border-t border-slate-800">
                            <Label>Points Calculation System</Label>
                            <p className="text-slate-500 text-xs mb-3">
                                Choose whether points are earned based on the monetary amount spent or the volume of fuel filled in liters.
                            </p>
                            <div className="grid grid-cols-2 gap-3">
                                <button type="button"
                                    onClick={() => updL('pointsSystemType', 'currency')}
                                    className={`flex flex-col items-center justify-center p-4 rounded-xl border text-center transition-all ${
                                        form.loyalty.pointsSystemType !== 'volume'
                                            ? 'bg-slate-800 border-slate-700 text-white shadow-lg'
                                            : 'bg-slate-900/40 border-slate-800 text-slate-400 hover:text-white hover:border-slate-700'
                                    }`}
                                    style={form.loyalty.pointsSystemType !== 'volume' ? { borderLeft: `3px solid ${themeColor}`, boxShadow: `0 4px 12px ${themeColor}10` } : {}}>
                                    <span className="text-sm font-semibold mb-1">By Amount Spent (₹)</span>
                                    <span className="text-[11px] opacity-70">Earn points per ₹ spent</span>
                                </button>
                                <button type="button"
                                    onClick={() => updL('pointsSystemType', 'volume')}
                                    className={`flex flex-col items-center justify-center p-4 rounded-xl border text-center transition-all ${
                                        form.loyalty.pointsSystemType === 'volume'
                                            ? 'bg-slate-800 border-slate-700 text-white shadow-lg'
                                            : 'bg-slate-900/40 border-slate-800 text-slate-400 hover:text-white hover:border-slate-700'
                                    }`}
                                    style={form.loyalty.pointsSystemType === 'volume' ? { borderLeft: `3px solid ${themeColor}`, boxShadow: `0 4px 12px ${themeColor}10` } : {}}>
                                    <span className="text-sm font-semibold mb-1">By Volume (Liters)</span>
                                    <span className="text-[11px] opacity-70">Earn points per Litre filled</span>
                                </button>
                            </div>
                        </div>

                        {/* Points rate depending on selected mode */}
                        <div>
                            {form.loyalty.pointsSystemType === 'volume' ? (
                                <>
                                    <Label>Global Points Rate (Liters)</Label>
                                    <div className="flex items-center gap-3 bg-slate-800 border border-slate-700 rounded-xl px-4 py-3">
                                        <Gift className="w-4 h-4 text-orange-400 flex-shrink-0" />
                                        <input type="number" min={0.01} step={0.01}
                                            value={form.loyalty.pointsPerLitre}
                                            onChange={e => updL('pointsPerLitre', parseFloat(e.target.value) || 0)}
                                            className="w-20 bg-slate-700 border border-slate-600 text-white rounded-lg px-3 py-1.5 text-sm text-center focus:outline-none focus:border-orange-500" />
                                        <span className="text-slate-300 text-sm">point(s) per every 1 Litre filled</span>
                                    </div>
                                    <p className="text-slate-500 text-xs mt-1.5">E.g. set to 1.5 → customer gets 1.5 points per litre</p>
                                </>
                            ) : (
                                <>
                                    <Label>Global Points Rate (Spent Amount)</Label>
                                    <div className="flex items-center gap-3 bg-slate-800 border border-slate-700 rounded-xl px-4 py-3">
                                        <Gift className="w-4 h-4 text-orange-400 flex-shrink-0" />
                                        <span className="text-slate-300 text-sm">1 point per every</span>
                                        <input type="number" min={1} step={1}
                                            value={form.loyalty.pointsPerUnit}
                                            onChange={e => updL('pointsPerUnit', Number(e.target.value))}
                                            className="w-20 bg-slate-700 border border-slate-600 text-white rounded-lg px-3 py-1.5 text-sm text-center focus:outline-none focus:border-orange-500" />
                                        <span className="text-slate-300 text-sm">₹ spent</span>
                                    </div>
                                    <p className="text-slate-500 text-xs mt-1.5">E.g. set to 50 → customer gets 1 point per ₹50 spent</p>
                                </>
                            )}
                        </div>

                        <div className="pt-4 border-t border-slate-800 space-y-4">
                            <div>
                                <Label>Referral Bonus Points</Label>
                                <p className="text-slate-500 text-xs mb-3">
                                    Set how many loyalty points are awarded to a customer when a friend signs up using their referral code.
                                </p>
                                <div className="flex items-center gap-3 bg-slate-800 border border-slate-700 rounded-xl px-4 py-3">
                                    <Gift className="w-4 h-4 text-orange-400 flex-shrink-0" />
                                    <input type="number" min={0} step={1}
                                        value={form.loyalty.referralBonusPoints || 0}
                                        onChange={e => updL('referralBonusPoints', parseInt(e.target.value) || 0)}
                                        className="w-24 bg-slate-700 border border-slate-600 text-white rounded-lg px-3 py-1.5 text-sm text-center focus:outline-none focus:border-orange-500" />
                                    <span className="text-slate-300 text-sm">points awarded per referral</span>
                                </div>
                            </div>

                            <div>
                                <Label>Referral Fuel Purchase Threshold (Liters)</Label>
                                <p className="text-slate-500 text-xs mb-3">
                                    Minimum liters of fuel the newly referred user must buy before the referrer receives their bonus points. Set to <strong className="text-slate-400">0</strong> if not checking fuel volume.
                                </p>
                                <div className="flex items-center gap-3 bg-slate-800 border border-slate-700 rounded-xl px-4 py-3">
                                    <Fuel className="w-4 h-4 text-orange-400 flex-shrink-0" />
                                    <input type="number" min={0} step={1}
                                        value={form.loyalty.referralMinLiters || 0}
                                        onChange={e => updL('referralMinLiters', parseInt(e.target.value) || 0)}
                                        className="w-24 bg-slate-700 border border-slate-600 text-white rounded-lg px-3 py-1.5 text-sm text-center focus:outline-none focus:border-orange-500" />
                                    <span className="text-slate-300 text-sm">liters minimum fuel purchase required</span>
                                </div>
                            </div>

                            <div>
                                <Label>Referral Spent Amount Threshold (Rupees)</Label>
                                <p className="text-slate-500 text-xs mb-3">
                                    Minimum spent amount in rupees the newly referred user must reach before the referrer receives their bonus points. Set to <strong className="text-slate-400">0</strong> if not checking amount.
                                </p>
                                <div className="flex items-center gap-3 bg-slate-800 border border-slate-700 rounded-xl px-4 py-3">
                                    <IndianRupee className="w-4 h-4 text-orange-400 flex-shrink-0" />
                                    <input type="number" min={0} step={10}
                                        value={form.loyalty.referralMinAmount || 0}
                                        onChange={e => updL('referralMinAmount', parseInt(e.target.value) || 0)}
                                        className="w-24 bg-slate-700 border border-slate-600 text-white rounded-lg px-3 py-1.5 text-sm text-center focus:outline-none focus:border-orange-500" />
                                    <span className="text-slate-300 text-sm">rupees minimum purchase amount required</span>
                                </div>
                            </div>
                        </div>

                        <div>
                            <Label>Fuel Types That Earn Points</Label>
                            <p className="text-slate-500 text-xs mb-3">
                                Select which fuels earn points. Leave <strong className="text-slate-400">all unselected</strong> to give points on every fuel type.
                            </p>
                            <div className="flex flex-wrap gap-2">
                                {pumpFuelTypes.map(fuel => {
                                    const cfg      = FUEL_CFG[fuel] || FUEL_CFG.Petrol;
                                    const selected = form.loyalty.eligibleFuelTypes.includes(fuel);
                                    return (
                                        <button key={fuel} type="button"
                                            onClick={() => toggleFuelEligibility(fuel)}
                                            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium border transition-all ${
                                                selected
                                                    ? 'text-white border-transparent shadow-lg'
                                                    : 'bg-slate-800 border-slate-700 text-slate-400 hover:text-white hover:border-slate-600'
                                            }`}
                                            style={selected ? { backgroundColor: cfg.color, borderColor: cfg.color, boxShadow: `0 4px 12px ${cfg.color}40` } : {}}>
                                            <span className={`w-2 h-2 rounded-full ${selected ? 'bg-white' : cfg.dot}`} />
                                            {fuel}
                                            {selected && <span className="text-[10px] opacity-80">✓ earns pts</span>}
                                        </button>
                                    );
                                })}
                            </div>
                            {form.loyalty.eligibleFuelTypes.length === 0 && (
                                <p className="text-slate-500 text-xs mt-2 flex items-center gap-1">
                                    <span className="text-emerald-400">✓</span>
                                    All fuel types earn points (no restriction)
                                </p>
                            )}
                        </div>

                        {/* Fuel-specific rates override */}
                        <div className="pt-2 border-t border-slate-800">
                            {form.loyalty.pointsSystemType === 'volume' ? (
                                <>
                                    <Label>Fuel-Specific Point Rates (Optional)</Label>
                                    <p className="text-slate-500 text-xs mb-3">
                                        Set how many points are earned per 1 Litre filled for each fuel type individually. Leave empty to use the global rate.
                                    </p>
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                        {pumpFuelTypes.map(fuel => {
                                            const rate = form.loyalty.fuelRatesVolume?.[fuel] !== undefined ? form.loyalty.fuelRatesVolume[fuel] : '';
                                            return (
                                                <div key={fuel} className="flex items-center justify-between p-3 bg-slate-800/40 border border-slate-800 rounded-xl">
                                                    <span className="text-slate-300 text-sm font-medium">{fuel}</span>
                                                    <div className="flex items-center gap-2">
                                                        <input type="number" min={0} step={0.01}
                                                            value={rate}
                                                            onChange={e => updFuelRateVolume(fuel, e.target.value)}
                                                            placeholder="Global rate"
                                                            className="w-24 bg-slate-700 border border-slate-600 text-white rounded-lg px-2.5 py-1.5 text-sm text-right focus:outline-none focus:border-orange-500" />
                                                        <span className="text-slate-400 text-xs">pts / Litre</span>
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                </>
                            ) : (
                                <>
                                    <Label>Fuel-Specific Point Rates (Optional)</Label>
                                    <p className="text-slate-500 text-xs mb-3">
                                        Set how many points are earned per ₹100 spent for each fuel type individually. Leave empty to use the global rate.
                                    </p>
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                        {pumpFuelTypes.map(fuel => {
                                            const rate = form.loyalty.fuelRates?.[fuel] !== undefined ? form.loyalty.fuelRates[fuel] : '';
                                            return (
                                                <div key={fuel} className="flex items-center justify-between p-3 bg-slate-800/40 border border-slate-800 rounded-xl">
                                                    <span className="text-slate-300 text-sm font-medium">{fuel}</span>
                                                    <div className="flex items-center gap-2">
                                                        <input type="number" min={0} step={0.01}
                                                            value={rate}
                                                            onChange={e => updFuelRate(fuel, e.target.value)}
                                                            placeholder="Global rate"
                                                            className="w-24 bg-slate-700 border border-slate-600 text-white rounded-lg px-2.5 py-1.5 text-sm text-right focus:outline-none focus:border-orange-500" />
                                                        <span className="text-slate-400 text-xs">pts / ₹100</span>
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                </>
                            )}
                        </div>
                    </div>
                )}

                {/* Live preview */}
                <div className={`p-4 rounded-xl border ${form.loyalty.enabled ? 'bg-orange-500/5 border-orange-500/15' : 'bg-slate-800/50 border-slate-700'}`}>
                    <div className="flex items-center gap-2 mb-3">
                        <Star className={`w-4 h-4 ${form.loyalty.enabled ? 'text-orange-400' : 'text-slate-500'}`} />
                        <p className={`text-sm font-semibold ${form.loyalty.enabled ? 'text-orange-400' : 'text-slate-500'}`}>
                            {form.loyalty.pointsSystemType === 'volume'
                                ? 'Loyalty Preview — 10 Litres Transaction'
                                : 'Loyalty Preview — ₹1,000 Transaction'}
                        </p>
                    </div>
                    {!form.loyalty.enabled ? (
                        <p className="text-slate-500 text-sm">Points program is disabled — no points will be earned.</p>
                    ) : (
                        <div className="space-y-1.5">
                            {pumpFuelTypes.map(fuel => {
                                const cfg      = FUEL_CFG[fuel] || FUEL_CFG.Petrol;
                                const eligible = activeFuels.includes(fuel);
                                
                                let previewPts = 0;
                                if (eligible) {
                                    if (form.loyalty.pointsSystemType === 'volume') {
                                        const fuelRateVol = form.loyalty.fuelRatesVolume?.[fuel];
                                        if (fuelRateVol !== undefined && fuelRateVol !== null && fuelRateVol !== '') {
                                            previewPts = 10 * parseFloat(fuelRateVol);
                                        } else {
                                            previewPts = 10 * (form.loyalty.pointsPerLitre ?? 1);
                                        }
                                    } else {
                                        const fuelRate = form.loyalty.fuelRates?.[fuel];
                                        if (fuelRate !== undefined && fuelRate !== null && fuelRate !== '') {
                                            previewPts = 1000 * (parseFloat(fuelRate) / 100);
                                        } else {
                                            previewPts = 1000 / ppu;
                                        }
                                    }
                                    previewPts = Math.round(previewPts * 100) / 100;
                                }
                                
                                return (
                                    <div key={fuel} className="flex items-center justify-between">
                                        <div className="flex items-center gap-2">
                                            <span className="w-2 h-2 rounded-full" style={{ backgroundColor: cfg.color }} />
                                            <span className="text-slate-300 text-sm">{fuel}</span>
                                        </div>
                                        {eligible
                                            ? <span className="text-emerald-400 text-sm font-bold">+{previewPts} pts</span>
                                            : <span className="text-slate-600 text-sm">No points</span>
                                        }
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>

                <div>
                    <Label>Timezone</Label>
                    <select className={inputCls} value={form.general.timezone} onChange={e => updG('timezone', e.target.value)}>
                        <option value="Asia/Kolkata (IST)">Asia/Kolkata (IST)</option>
                        <option value="UTC">UTC</option>
                        <option value="America/New_York (EST)">America/New_York (EST)</option>
                    </select>
                </div>
            </div>

            <SaveBar dirty={dirty} saving={saving} onSave={handleSave}
                onReset={() => setForm(JSON.parse(JSON.stringify(original)))} savedMsg={savedMsg} />
        </div>
    );
}

// ── ④ NOTIFICATIONS TAB ──────────────────────────────────────
function NotificationsTab({ themeColor }) {
    const [form, setForm]         = useState({ notifications: { emailAlerts: true, mobilePush: true, adminDigests: true } });
    const [original, setOriginal] = useState(null);
    const [loading, setLoading]   = useState(true);
    const [saving, setSaving]     = useState(false);
    const [savedMsg, setSavedMsg] = useState('');

    useEffect(() => {
        const load = async () => {
            try {
                const { data } = await getSettings();
                const init = { notifications: { emailAlerts: data.notifications?.emailAlerts ?? true, mobilePush: data.notifications?.mobilePush ?? true, adminDigests: data.notifications?.adminDigests ?? true } };
                setForm(init);
                setOriginal(init);
            } catch { /**/ }
            finally { setLoading(false); }
        };
        load();
    }, []);

    const dirty = original && JSON.stringify(form) !== JSON.stringify(original);
    const upd = (field, val) => setForm(p => ({ ...p, notifications: { ...p.notifications, [field]: val } }));

    const handleSave = async () => {
        setSaving(true);
        try {
            await updateSettings(form);
            setOriginal({ ...form, notifications: { ...form.notifications } });
            setSavedMsg('Notification preferences saved!');
            setTimeout(() => setSavedMsg(''), 3500);
        } catch (e) { console.error(e); }
        finally { setSaving(false); }
    };

    if (loading) return <div className="flex justify-center h-40 items-center"><Loader2 className="w-8 h-8 animate-spin text-orange-500" /></div>;

    const notifItems = [
        { key: 'emailAlerts',  label: 'Email Alerts',         desc: 'Transaction confirmations, price updates, and system alerts sent to your email',     icon: Bell },
        { key: 'mobilePush',   label: 'Push Notifications',   desc: 'Real-time alerts on mobile app when a new transaction or customer joins',            icon: Zap  },
        { key: 'adminDigests', label: 'Daily Digest',         desc: 'Morning summary at 8 AM with yesterday\'s revenue, new customers, and top insights', icon: Star },
    ];

    return (
        <div className="space-y-5 max-w-2xl">
            <div>
                <h2 className="text-lg font-bold text-white">Notification Preferences</h2>
                <p className="text-slate-400 text-sm mt-0.5">Choose how and when FuelSync contacts you</p>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-1">
                {notifItems.map(item => (
                    <div key={item.key} className="flex items-start justify-between py-4 border-b border-slate-800/50 last:border-0 gap-4">
                        <div className="flex items-start gap-3">
                            <div className="w-8 h-8 rounded-lg bg-orange-500/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                                <item.icon className="w-4 h-4 text-orange-400" />
                            </div>
                            <div>
                                <p className="text-white text-sm font-medium">{item.label}</p>
                                <p className="text-slate-500 text-xs mt-0.5">{item.desc}</p>
                            </div>
                        </div>
                        <button type="button" onClick={() => upd(item.key, !form.notifications[item.key])}
                            className={`w-11 h-6 rounded-full relative transition-all flex-shrink-0 mt-1 ${form.notifications[item.key] ? 'bg-orange-500' : 'bg-slate-700'}`}>
                            <div className={`w-4 h-4 bg-white rounded-full absolute top-1 shadow-md transition-all duration-200 ${form.notifications[item.key] ? 'right-1' : 'left-1'}`} />
                        </button>
                    </div>
                ))}
            </div>

            <SaveBar dirty={dirty} saving={saving} onSave={handleSave}
                onReset={() => setForm({ ...original, notifications: { ...original.notifications } })} savedMsg={savedMsg} />
        </div>
    );
}

// ── MAIN CONFIGURATION PAGE ───────────────────────────────────
const Configuration = () => {
    const { pump, isOwner } = useAuth();
    const [activeTab, setActiveTab] = useState('fuel');
    const themeColor = pump?.themeColor || '#15803d';

    // Fix SAAllUsers import error while we're here
    const tabs = [
        { id: 'fuel',          label: 'Fuel Prices',   icon: Fuel,      Component: FuelPricesTab },
        ...(isOwner ? [
            { id: 'branding',      label: 'Pump Branding', icon: Palette,   Component: BrandingTab  },
            { id: 'general',       label: 'General',       icon: Settings,  Component: GeneralTab   },
            { id: 'notifications', label: 'Notifications', icon: Bell,      Component: NotificationsTab },
        ] : []),
    ];

    const ActiveComponent = tabs.find(t => t.id === activeTab)?.Component;

    return (
        <div className="space-y-6">
            {/* Header */}
            <div>
                <h1 className="text-2xl font-bold text-white">Configuration</h1>
                <p className="text-slate-400 text-sm mt-1">
                    {isOwner ? 'Manage fuel prices, pump branding, loyalty settings, and notifications' : 'View fuel prices'}
                </p>
            </div>

            {/* Tab bar */}
            {isOwner && (
                <div className="flex gap-1 bg-slate-900 border border-slate-800 rounded-2xl p-1.5 w-fit flex-wrap">
                    {tabs.map(tab => (
                        <button key={tab.id} onClick={() => setActiveTab(tab.id)}
                            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all ${activeTab === tab.id ? 'text-white shadow-lg' : 'text-slate-400 hover:text-white hover:bg-slate-800'}`}
                            style={activeTab === tab.id ? { backgroundColor: themeColor, boxShadow: `0 4px 15px ${themeColor}35` } : {}}>
                            <tab.icon className="w-4 h-4" />
                            {tab.label}
                        </button>
                    ))}
                </div>
            )}

            {/* Tab content */}
            <AnimatePresence mode="wait">
                <motion.div key={activeTab}
                    initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                    transition={{ duration: 0.18 }}>
                    {ActiveComponent && <ActiveComponent themeColor={themeColor} pumpFuelTypes={pump?.fuelTypes?.length > 0 ? pump.fuelTypes : ['Petrol', 'Diesel', 'CNG']} />}
                </motion.div>
            </AnimatePresence>
        </div>
    );
};

export default Configuration;
