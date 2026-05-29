import { useState, useEffect } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Fuel, Eye, EyeOff, Loader2, MapPin, CheckCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getPumpBySlug } from '../api/auth';

const CustomerRegister = () => {
    const { slug } = useParams();
    const { registerCustomer } = useAuth();
    const navigate = useNavigate();

    const [pump, setPump] = useState(null);
    const [pumpLoading, setPumpLoading] = useState(true);
    const [pumpError, setPumpError] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const [formData, setFormData] = useState({
        name: '', email: '', password: '', referCode: '',
        phone: '', vehicleNumber: '', vehicleType: '4-Wheeler'
    });

    useEffect(() => {
        const fetchPump = async () => {
            try {
                const { data } = await getPumpBySlug(slug);
                setPump(data);
            } catch (err) {
                setPumpError('This registration link is invalid or the pump is not available.');
            } finally {
                setPumpLoading(false);
            }
        };
        fetchPump();
    }, [slug]);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
        setError('');
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!formData.name.trim()) { setError('Full name is required'); return; }
        if (!formData.email.trim() || !/\S+@\S+\.\S+/.test(formData.email)) { setError('Valid email is required'); return; }
        if (!formData.phone.trim()) { setError('Phone number is required'); return; }
        if (formData.phone.trim().length < 10) { setError('Phone number must be at least 10 digits'); return; }
        if (!formData.vehicleNumber.trim()) { setError('Vehicle number is required'); return; }
        if (formData.password.length < 8) { setError('Password must be at least 8 characters'); return; }

        setLoading(true);
        setError('');
        try {
            await registerCustomer({ ...formData, pumpSlug: slug });
            navigate('/customer/dashboard');
        } catch (err) {
            setError(err.response?.data?.message || 'Registration failed. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const themeColor = pump?.themeColor || '#f97316';

    if (pumpLoading) {
        return (
            <div className="min-h-screen bg-slate-950 flex items-center justify-center">
                <Loader2 className="w-8 h-8 text-orange-500 animate-spin" />
            </div>
        );
    }

    if (pumpError) {
        return (
            <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4">
                <div className="text-center max-w-md">
                    <div className="w-16 h-16 bg-red-500/10 rounded-full flex items-center justify-center mx-auto mb-4">
                        <Fuel className="w-8 h-8 text-red-400" />
                    </div>
                    <h1 className="text-xl font-bold text-white mb-2">Link Not Found</h1>
                    <p className="text-slate-400 text-sm mb-6">{pumpError}</p>
                    <Link to="/" className="text-orange-400 hover:text-orange-300">← Back to FuelSync</Link>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4">
            <div className="fixed inset-0 overflow-hidden pointer-events-none">
                <div className="absolute top-0 left-0 w-[500px] h-[500px] opacity-10 rounded-full blur-3xl"
                    style={{ backgroundColor: themeColor }} />
                <div className="absolute bottom-0 right-0 w-[300px] h-[300px] bg-violet-500/5 rounded-full blur-3xl" />
            </div>

            <div className="w-full max-w-md relative z-10">
                {/* Pump Branding */}
                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-center mb-8"
                >
                    <div className="flex items-center justify-center gap-3 mb-3">
                        <div
                            className="w-14 h-14 rounded-2xl flex items-center justify-center shadow-xl"
                            style={{ backgroundColor: themeColor }}
                        >
                            <Fuel className="w-8 h-8 text-white" />
                        </div>
                    </div>
                    <h1 className="text-2xl font-bold text-white">{pump?.name}</h1>
                    {pump?.address && (
                        <div className="flex items-center justify-center gap-1.5 mt-1 text-slate-400">
                            <MapPin className="w-3.5 h-3.5" />
                            <span className="text-sm">{pump.address}</span>
                        </div>
                    )}
                    <p className="text-slate-500 text-sm mt-2">Create your loyalty account</p>
                </motion.div>

                {/* Benefits */}
                <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="grid grid-cols-3 gap-2 mb-6"
                >
                    {['Earn Points', 'Get Rewards', 'Track History'].map((b) => (
                        <div key={b} className="bg-slate-900 border border-slate-800 rounded-xl p-3 text-center">
                            <CheckCircle className="w-4 h-4 mx-auto mb-1" style={{ color: themeColor }} />
                            <p className="text-white text-xs font-medium">{b}</p>
                        </div>
                    ))}
                </motion.div>

                {/* Form */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    className="bg-slate-900 border border-slate-800 rounded-2xl p-7 shadow-xl"
                >
                    <h2 className="text-lg font-bold text-white mb-5">Join {pump?.name}</h2>

                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-300 mb-1.5">Full Name</label>
                            <input type="text" name="name" value={formData.name} onChange={handleChange}
                                placeholder="Your full name"
                                className="w-full bg-slate-800 border border-slate-700 text-white placeholder-slate-500 rounded-xl px-4 py-3 text-sm focus:outline-none transition-all"
                                onFocus={e => e.target.style.borderColor = themeColor}
                                onBlur={e => e.target.style.borderColor = ''}
                            />
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-300 mb-1.5">Email Address</label>
                                <input type="email" name="email" value={formData.email} onChange={handleChange}
                                    placeholder="you@example.com"
                                    className="w-full bg-slate-800 border border-slate-700 text-white placeholder-slate-500 rounded-xl px-4 py-3 text-sm focus:outline-none transition-all"
                                    onFocus={e => e.target.style.borderColor = themeColor}
                                    onBlur={e => e.target.style.borderColor = ''}
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-300 mb-1.5">Phone Number</label>
                                <input type="tel" name="phone" value={formData.phone} onChange={handleChange}
                                    placeholder="9876543210"
                                    maxLength={10}
                                    className="w-full bg-slate-800 border border-slate-700 text-white placeholder-slate-500 rounded-xl px-4 py-3 text-sm focus:outline-none transition-all"
                                    onFocus={e => e.target.style.borderColor = themeColor}
                                    onBlur={e => e.target.style.borderColor = ''}
                                />
                            </div>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-300 mb-1.5">Vehicle Number</label>
                                <input type="text" name="vehicleNumber" value={formData.vehicleNumber} onChange={handleChange}
                                    placeholder="DL3CAB1234"
                                    className="w-full bg-slate-800 border border-slate-700 text-white placeholder-slate-500 rounded-xl px-4 py-3 text-sm focus:outline-none transition-all uppercase"
                                    onFocus={e => e.target.style.borderColor = themeColor}
                                    onBlur={e => e.target.style.borderColor = ''}
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-300 mb-1.5">Vehicle Type</label>
                                <select name="vehicleType" value={formData.vehicleType} onChange={handleChange}
                                    className="w-full bg-slate-800 border border-slate-700 text-white rounded-xl px-4 py-3 text-sm focus:outline-none transition-all"
                                    onFocus={e => e.target.style.borderColor = themeColor}
                                    onBlur={e => e.target.style.borderColor = ''}
                                >
                                    <option value="2-Wheeler">2-Wheeler</option>
                                    <option value="4-Wheeler">4-Wheeler</option>
                                    <option value="Commercial">Commercial</option>
                                    <option value="Other">Other</option>
                                </select>
                            </div>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-300 mb-1.5">Password</label>
                            <div className="relative">
                                <input type={showPassword ? 'text' : 'password'} name="password" value={formData.password} onChange={handleChange}
                                    placeholder="Min 8 characters"
                                    className="w-full bg-slate-800 border border-slate-700 text-white placeholder-slate-500 rounded-xl px-4 py-3 pr-12 text-sm focus:outline-none transition-all"
                                    onFocus={e => e.target.style.borderColor = themeColor}
                                    onBlur={e => e.target.style.borderColor = ''}
                                />
                                <button type="button" onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200">
                                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                </button>
                            </div>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-300 mb-1.5">
                                Referral Code <span className="text-slate-500">(optional)</span>
                            </label>
                            <input type="text" name="referCode" value={formData.referCode} onChange={handleChange}
                                placeholder="ABC1234"
                                className="w-full bg-slate-800 border border-slate-700 text-white placeholder-slate-500 rounded-xl px-4 py-3 text-sm focus:outline-none transition-all uppercase"
                                onFocus={e => e.target.style.borderColor = themeColor}
                                onBlur={e => e.target.style.borderColor = ''}
                            />
                        </div>

                        {error && (
                            <div className="p-3 bg-red-500/10 border border-red-500/30 rounded-xl">
                                <p className="text-red-400 text-sm">{error}</p>
                            </div>
                        )}

                        <button type="submit" disabled={loading}
                            className="w-full py-3 rounded-xl font-semibold text-white flex items-center justify-center gap-2 transition-all duration-200 disabled:opacity-60"
                            style={{ backgroundColor: themeColor }}
                        >
                            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Create My Account'}
                        </button>
                    </form>

                    <p className="text-center text-slate-500 text-xs mt-4">
                        Already have an account?{' '}
                        <Link to="/login" className="font-medium" style={{ color: themeColor }}>Sign in</Link>
                    </p>
                </motion.div>

                <p className="text-center text-slate-600 text-xs mt-6">
                    Powered by <Link to="/" className="text-slate-500 hover:text-slate-400">FuelSync</Link>
                </p>
            </div>
        </div>
    );
};

export default CustomerRegister;
