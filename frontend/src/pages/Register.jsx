import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Fuel, User, Building2, FileText, Check, ArrowRight, ArrowLeft, Eye, EyeOff, Loader2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

import { loadPlans } from '../config/plans';

const getPlanColor = (planId, popular) => {
    if (planId === 'Starter') return 'border-slate-600 hover:border-slate-500';
    if (planId === 'Standard' || popular) return 'border-orange-500 bg-orange-500/5';
    if (planId === 'Enterprise') return 'border-violet-500 hover:border-violet-400';
    return 'border-slate-700 hover:border-slate-600';
};

const getPlanBadge = (plan) => {
    if (plan.id === 'Standard' || plan.popular) return 'POPULAR';
    return plan.badge || null;
};

const formatPrice = (price) => {
    const cleanPrice = String(price).replace(/₹/g, '');
    return `₹${cleanPrice}`;
};

const RANDOM_COLORS = ['#ec4899', '#8b5cf6', '#6366f1', '#14b8a6', '#f43f5e', '#a855f7', '#d946ef', '#10b981'];
const getRandomColor = () => RANDOM_COLORS[Math.floor(Math.random() * RANDOM_COLORS.length)];

const OIL_COMPANIES = [
    { id: 'Indian Oil', label: 'Indian Oil', short: 'IOCL', color: '#f97316' },     // orange
    { id: 'HPCL', label: 'HPCL', short: 'HP', color: '#1e40af' },                 // dark blue
    { id: 'BPCL', label: 'BPCL', short: 'BP', color: '#eab308' },                 // yellow
    { id: 'Nayara Energy', label: 'Nayara Energy', short: 'NE', color: '#06b6d4' }, // sea blue
    { id: 'Reliance BP', label: 'Reliance BP', short: 'RBP', color: '#16a34a' },   // green
    { id: 'Shell', label: 'Shell', short: 'SH', color: '#ef4444' },               // red
    { id: 'Other', label: 'Other / Private', short: 'OT', color: '#6366f1' },       // default random
];

const INDIAN_STATES = [
    'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh',
    'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jharkhand', 'Karnataka',
    'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram',
    'Nagaland', 'Odisha', 'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu',
    'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal',
    'Delhi', 'Jammu & Kashmir', 'Ladakh', 'Chandigarh', 'Puducherry'
];

const FUEL_TYPES = ['Petrol', 'Premium Petrol', 'Diesel', 'CNG', 'LPG', 'EV Charging'];

const DEALERSHIP_TYPES = [
    { id: 'Regular', label: 'Regular Dealership' },
    { id: 'Rural', label: 'Rural Retail Outlet' },
    { id: 'Highway', label: 'Highway Outlet' },
    { id: 'CNG Station', label: 'CNG Station' },
    { id: 'Private', label: 'Private / Captive' },
];

const Register = () => {
    const plansList = loadPlans();
    const [step, setStep] = useState(1);
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const { registerPump } = useAuth();
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        // Step 1 — Account
        name: '',
        email: '',
        password: '',
        // Step 2 — Pump Details
        pumpName: '',
        companyName: '',
        phone: '',
        address: '',
        state: '',
        pincode: '',
        subscriptionPlan: 'Standard',
        // Step 3 — Business Info
        gstNumber: '',
        licenseNumber: '',
        dealershipType: '',
        fuelTypes: [],
        numNozzles: '',
        openingTime: '06:00',
        closingTime: '22:00',
        is24Hours: false,
        themeColor: '#15803d'
    });

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData(prev => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
        setError('');
    };

    const toggleFuelType = (fuel) => {
        setFormData(prev => ({
            ...prev,
            fuelTypes: prev.fuelTypes.includes(fuel)
                ? prev.fuelTypes.filter(f => f !== fuel)
                : [...prev.fuelTypes, fuel]
        }));
    };

    // ── Validation per step ──
    const validateStep1 = () => {
        if (!formData.name.trim()) return 'Full name is required';
        if (!formData.email.trim()) return 'Email is required';
        if (!/\S+@\S+\.\S+/.test(formData.email)) return 'Please enter a valid email';
        if (formData.password.length < 8) return 'Password must be at least 8 characters';
        return null;
    };

    const validateStep2 = () => {
        if (!formData.pumpName.trim()) return 'Pump / business name is required';
        if (!formData.companyName) return 'Please select your oil company / brand';
        if (!formData.phone.trim()) return 'Phone number is required';
        if (!formData.state) return 'Please select your state';
        return null;
    };

    const handleNext = () => {
        const err = step === 1 ? validateStep1() : validateStep2();
        if (err) { setError(err); return; }
        setStep(prev => prev + 1);
        setError('');
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!formData.dealershipType) { setError('Please select dealership type'); return; }
        if (formData.fuelTypes.length === 0) { setError('Please select at least one fuel type'); return; }

        setLoading(true);
        setError('');
        try {
            await registerPump(formData);
            navigate('/dashboard');
        } catch (err) {
            setError(err.response?.data?.message || 'Registration failed. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const inputClass = "w-full bg-slate-800 border border-slate-700 text-white placeholder-slate-500 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500 transition-all";
    const labelClass = "block text-sm font-medium text-slate-300 mb-1.5";

    const steps = [
        { num: 1, label: 'Your Account', icon: User },
        { num: 2, label: 'Pump Details', icon: Building2 },
        { num: 3, label: 'Business Info', icon: FileText },
    ];

    return (
        <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4">
            {/* Background glows */}
            <div className="fixed inset-0 overflow-hidden pointer-events-none">
                <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-orange-500/5 rounded-full blur-3xl" />
                <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-violet-500/5 rounded-full blur-3xl" />
            </div>

            <div className="w-full max-w-lg relative z-10 py-8">
                {/* Logo */}
                <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col items-center mb-8">
                    <Link to="/" className="flex items-center gap-3">
                        <div className="w-12 h-12 bg-gradient-to-br from-orange-500 to-red-600 rounded-2xl flex items-center justify-center shadow-xl">
                            <Fuel className="w-7 h-7 text-white" />
                        </div>
                        <span className="text-2xl font-bold text-white">FuelSync</span>
                    </Link>
                    <p className="text-slate-400 mt-2 text-sm">Start your 14-day free trial</p>
                </motion.div>

                {/* Stepper */}
                <div className="flex items-center justify-center gap-3 mb-8">
                    {steps.map((s, i) => (
                        <div key={s.num} className="flex items-center gap-3">
                            <div className={`flex items-center gap-2 ${step >= s.num ? 'opacity-100' : 'opacity-35'}`}>
                                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-all duration-300 ${
                                    step > s.num ? 'bg-emerald-500 text-white'
                                    : step === s.num ? 'bg-orange-500 text-white'
                                    : 'bg-slate-700 text-slate-400'
                                }`}>
                                    {step > s.num ? <Check className="w-4 h-4" /> : s.num}
                                </div>
                                <span className={`text-xs font-medium hidden sm:block ${step >= s.num ? 'text-white' : 'text-slate-500'}`}>{s.label}</span>
                            </div>
                            {i < steps.length - 1 && (
                                <div className={`w-10 h-px transition-colors duration-300 ${step > i + 1 ? 'bg-emerald-500' : 'bg-slate-700'}`} />
                            )}
                        </div>
                    ))}
                </div>

                {/* Card */}
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-slate-900 border border-slate-800 rounded-2xl p-8 shadow-xl">
                    <AnimatePresence mode="wait">

                        {/* ── STEP 1: Account ── */}
                        {step === 1 && (
                            <motion.div key="step1" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }}>
                                <h2 className="text-xl font-bold text-white mb-1">Create your account</h2>
                                <p className="text-slate-400 text-sm mb-6">You'll be the owner/admin of your pump</p>

                                <div className="space-y-4">
                                    <div>
                                        <label className={labelClass}>Full Name</label>
                                        <input type="text" name="name" value={formData.name} onChange={handleChange} placeholder="Rajesh Sharma" className={inputClass} />
                                    </div>
                                    <div>
                                        <label className={labelClass}>Email Address</label>
                                        <input type="email" name="email" value={formData.email} onChange={handleChange} placeholder="rajesh@example.com" className={inputClass} />
                                    </div>
                                    <div>
                                        <label className={labelClass}>Password</label>
                                        <div className="relative">
                                            <input
                                                type={showPassword ? 'text' : 'password'}
                                                name="password" value={formData.password} onChange={handleChange}
                                                placeholder="Min 8 characters" className={`${inputClass} pr-12`}
                                            />
                                            <button type="button" onClick={() => setShowPassword(!showPassword)}
                                                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200">
                                                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                            </button>
                                        </div>
                                    </div>
                                </div>

                                {error && <div className="mt-4 p-3 bg-red-500/10 border border-red-500/30 rounded-xl"><p className="text-red-400 text-sm">{error}</p></div>}

                                <button onClick={handleNext} className="w-full mt-6 bg-orange-500 hover:bg-orange-600 text-white py-3 rounded-xl font-semibold flex items-center justify-center gap-2 transition-all shadow-lg shadow-orange-500/25">
                                    Continue <ArrowRight className="w-4 h-4" />
                                </button>
                            </motion.div>
                        )}

                        {/* ── STEP 2: Pump Details ── */}
                        {step === 2 && (
                            <motion.div key="step2" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                                <h2 className="text-xl font-bold text-white mb-1">Pump Details</h2>
                                <p className="text-slate-400 text-sm mb-6">Tell us about your petrol pump</p>

                                <div className="space-y-4">
                                    {/* Pump Name */}
                                    <div>
                                        <label className={labelClass}>Pump / Business Name</label>
                                        <input type="text" name="pumpName" value={formData.pumpName} onChange={handleChange} placeholder="HP Fuels Laxmi Nagar" className={inputClass} />
                                        {formData.pumpName && (
                                            <p className="text-xs text-slate-500 mt-1.5">
                                                Customer link: <span className="text-orange-400">/join/{formData.pumpName.toLowerCase().replace(/[^a-z0-9\s]/g, '').replace(/\s+/g, '-').substring(0, 20)}-xxx</span>
                                            </p>
                                        )}
                                    </div>

                                    {/* Oil Company */}
                                    <div>
                                        <label className={labelClass}>Oil Company / Brand</label>
                                        <div className="grid grid-cols-4 gap-2">
                                            {OIL_COMPANIES.map(co => (
                                                <button
                                                    key={co.id} type="button"
                                                    onClick={() => {
                                                        let color = co.color;
                                                        if (co.id === 'Other') {
                                                            color = getRandomColor();
                                                        }
                                                        setFormData(p => ({ ...p, companyName: co.id, themeColor: color }));
                                                    }}
                                                    className={`p-2.5 rounded-xl border-2 text-center transition-all duration-200 ${formData.companyName === co.id ? 'scale-105 shadow-lg' : 'border-slate-700 hover:border-slate-500 bg-slate-800'}`}
                                                    style={formData.companyName === co.id ? { borderColor: formData.themeColor || co.color, backgroundColor: (formData.themeColor || co.color) + '18' } : {}}
                                                >
                                                    <div className="w-7 h-7 rounded-full mx-auto mb-1 flex items-center justify-center text-white text-xs font-black"
                                                        style={{ backgroundColor: formData.companyName === co.id ? (formData.themeColor || co.color) : '#334155' }}>
                                                        {co.short.charAt(0)}
                                                    </div>
                                                    <p className="text-xs font-semibold leading-tight text-slate-300">{co.label}</p>
                                                </button>
                                            ))}
                                        </div>
                                    </div>

                                    {/* Phone + Pincode */}
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className={labelClass}>Phone Number</label>
                                            <input type="tel" name="phone" value={formData.phone} onChange={handleChange} placeholder="9876543210" className={inputClass} />
                                        </div>
                                        <div>
                                            <label className={labelClass}>Pincode</label>
                                            <input type="text" name="pincode" value={formData.pincode} onChange={handleChange} placeholder="110092" maxLength={6} className={inputClass} />
                                        </div>
                                    </div>

                                    {/* State */}
                                    <div>
                                        <label className={labelClass}>State</label>
                                        <select name="state" value={formData.state} onChange={handleChange} className={inputClass}>
                                            <option value="">Select your state...</option>
                                            {INDIAN_STATES.map(s => <option key={s} value={s}>{s}</option>)}
                                        </select>
                                    </div>

                                    {/* Address */}
                                    <div>
                                        <label className={labelClass}>Full Address</label>
                                        <input type="text" name="address" value={formData.address} onChange={handleChange} placeholder="Plot 12, Laxmi Nagar, New Delhi" className={inputClass} />
                                    </div>

                                    {/* Plan */}
                                    <div>
                                        <label className={labelClass}>Select Plan</label>
                                        <div className="grid grid-cols-3 gap-2">
                                            {plansList.map(plan => {
                                                const color = getPlanColor(plan.id, plan.popular);
                                                const badge = getPlanBadge(plan);
                                                const priceDisplay = formatPrice(plan.price);
                                                return (
                                                    <button key={plan.id} type="button"
                                                        onClick={() => setFormData(p => ({ ...p, subscriptionPlan: plan.id }))}
                                                        className={`relative p-3 rounded-xl border-2 text-left transition-all duration-200 ${formData.subscriptionPlan === plan.id ? color : 'border-slate-700 hover:border-slate-600'}`}>
                                                        {badge && <span className="absolute -top-2 right-2 bg-orange-500 text-white text-xs px-1.5 py-0.5 rounded-md font-bold">{badge}</span>}
                                                        <p className="text-white font-semibold text-sm">{plan.name}</p>
                                                        <p className="text-orange-400 font-bold text-sm">{priceDisplay}<span className="text-slate-500 text-xs font-normal">/mo</span></p>
                                                    </button>
                                                );
                                            })}
                                        </div>
                                        <p className="text-xs text-slate-500 mt-2">✨ 14-day free trial. No credit card required.</p>
                                    </div>
                                </div>

                                {error && <div className="mt-4 p-3 bg-red-500/10 border border-red-500/30 rounded-xl"><p className="text-red-400 text-sm">{error}</p></div>}

                                <div className="flex gap-3 pt-4">
                                    <button type="button" onClick={() => setStep(1)} className="flex-1 bg-slate-800 hover:bg-slate-700 text-white py-3 rounded-xl font-semibold flex items-center justify-center gap-2 transition-all">
                                        <ArrowLeft className="w-4 h-4" /> Back
                                    </button>
                                    <button type="button" onClick={handleNext} className="flex-1 bg-orange-500 hover:bg-orange-600 text-white py-3 rounded-xl font-semibold flex items-center justify-center gap-2 transition-all shadow-lg shadow-orange-500/25">
                                        Continue <ArrowRight className="w-4 h-4" />
                                    </button>
                                </div>
                            </motion.div>
                        )}

                        {/* ── STEP 3: Business Info ── */}
                        {step === 3 && (
                            <motion.div key="step3" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                                <h2 className="text-xl font-bold text-white mb-1">Business Information</h2>
                                <p className="text-slate-400 text-sm mb-6">Regulatory & operational details</p>

                                <form onSubmit={handleSubmit} className="space-y-5">

                                    {/* GST + License */}
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className={labelClass}>GST Number <span className="text-slate-500 font-normal">(optional)</span></label>
                                            <input type="text" name="gstNumber" value={formData.gstNumber} onChange={handleChange}
                                                placeholder="22AAAAA0000A1Z5" maxLength={15}
                                                className={`${inputClass} uppercase`} />
                                        </div>
                                        <div>
                                            <label className={labelClass}>Dealership / License No.</label>
                                            <input type="text" name="licenseNumber" value={formData.licenseNumber} onChange={handleChange}
                                                placeholder="DL-IOC-2024-XXXX" className={inputClass} />
                                        </div>
                                    </div>

                                    {/* Dealership Type */}
                                    <div>
                                        <label className={labelClass}>Dealership Type</label>
                                        <div className="grid grid-cols-2 gap-2">
                                            {DEALERSHIP_TYPES.map(dt => (
                                                <button key={dt.id} type="button"
                                                    onClick={() => setFormData(p => ({ ...p, dealershipType: dt.id }))}
                                                    className={`px-3 py-2.5 rounded-xl border-2 text-sm font-medium text-left transition-all ${
                                                        formData.dealershipType === dt.id
                                                            ? 'border-orange-500 bg-orange-500/10 text-orange-400'
                                                            : 'border-slate-700 text-slate-400 hover:border-slate-600 bg-slate-800'
                                                    }`}>
                                                    {dt.label}
                                                </button>
                                            ))}
                                        </div>
                                    </div>

                                    {/* Fuel Types */}
                                    <div>
                                        <label className={labelClass}>Available Fuel Types</label>
                                        <div className="flex flex-wrap gap-2">
                                            {FUEL_TYPES.map(fuel => (
                                                <button key={fuel} type="button"
                                                    onClick={() => toggleFuelType(fuel)}
                                                    className={`px-4 py-2 rounded-full border-2 text-sm font-semibold transition-all ${
                                                        formData.fuelTypes.includes(fuel)
                                                            ? 'border-orange-500 bg-orange-500/15 text-orange-400'
                                                            : 'border-slate-700 text-slate-400 hover:border-slate-600 bg-slate-800'
                                                    }`}>
                                                    {formData.fuelTypes.includes(fuel) && '✓ '}{fuel}
                                                </button>
                                            ))}
                                        </div>
                                    </div>

                                    {/* Nozzles */}
                                    <div>
                                        <label className={labelClass}>Number of Fuel Dispensers / Nozzles</label>
                                        <select name="numNozzles" value={formData.numNozzles} onChange={handleChange} className={inputClass}>
                                            <option value="">Select...</option>
                                            {['1–2', '3–4', '5–6', '7–10', '10–15', '15+'].map(n => (
                                                <option key={n} value={n}>{n} nozzles</option>
                                            ))}
                                        </select>
                                    </div>

                                    {/* Operating Hours */}
                                    <div>
                                        <label className={labelClass}>Operating Hours</label>
                                        <div className="flex items-center gap-3">
                                            <input type="time" name="openingTime" value={formData.openingTime} onChange={handleChange}
                                                disabled={formData.is24Hours}
                                                className={`${inputClass} flex-1 disabled:opacity-40`} />
                                            <span className="text-slate-500 text-sm font-medium">to</span>
                                            <input type="time" name="closingTime" value={formData.closingTime} onChange={handleChange}
                                                disabled={formData.is24Hours}
                                                className={`${inputClass} flex-1 disabled:opacity-40`} />
                                        </div>
                                        <label className="flex items-center gap-2 mt-2 cursor-pointer group">
                                            <div
                                                onClick={() => setFormData(p => ({ ...p, is24Hours: !p.is24Hours }))}
                                                className={`w-10 h-5 rounded-full relative transition-colors ${formData.is24Hours ? 'bg-orange-500' : 'bg-slate-700'}`}>
                                                <div className={`w-3.5 h-3.5 bg-white rounded-full absolute top-0.5 shadow transition-all ${formData.is24Hours ? 'right-0.5' : 'left-0.5'}`} />
                                            </div>
                                            <span className="text-sm text-slate-400 group-hover:text-slate-300">Open 24 hours</span>
                                        </label>
                                    </div>

                                    {error && <div className="p-3 bg-red-500/10 border border-red-500/30 rounded-xl"><p className="text-red-400 text-sm">{error}</p></div>}

                                    <div className="flex gap-3 pt-2">
                                        <button type="button" onClick={() => setStep(2)} className="flex-1 bg-slate-800 hover:bg-slate-700 text-white py-3 rounded-xl font-semibold flex items-center justify-center gap-2 transition-all">
                                            <ArrowLeft className="w-4 h-4" /> Back
                                        </button>
                                        <button type="submit" disabled={loading}
                                            className="flex-1 bg-orange-500 hover:bg-orange-600 disabled:opacity-60 text-white py-3 rounded-xl font-semibold flex items-center justify-center gap-2 transition-all shadow-lg shadow-orange-500/25">
                                            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <><Check className="w-4 h-4" /> Launch Pump</>}
                                        </button>
                                    </div>
                                </form>
                            </motion.div>
                        )}

                    </AnimatePresence>
                </motion.div>

                <p className="text-center text-slate-500 text-sm mt-6">
                    Already have an account?{' '}
                    <Link to="/login" className="text-orange-400 hover:text-orange-300 font-medium">Sign in</Link>
                </p>
            </div>
        </div>
    );
};

export default Register;
