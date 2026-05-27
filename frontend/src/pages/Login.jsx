import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Fuel, Eye, EyeOff, Loader2, Shield } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Login = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const { login } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!email || !password) { setError('Please fill in all fields'); return; }
        setLoading(true);
        setError('');
        try {
            const data = await login(email, password);
            // Role-based redirect
            if (data.role === 'superadmin') navigate('/super-admin');
            else if (data.role === 'owner' || data.role === 'staff') navigate('/dashboard');
            else navigate('/customer/dashboard');
        } catch (err) {
            setError(err.response?.data?.message || 'Invalid email or password');
        } finally {
            setLoading(false);
        }
    };

    const demoAccounts = [
        { label: 'Super Admin', email: 'superadmin@fuelsync.com', password: 'SuperAdmin@123', color: 'text-orange-400' },
        { label: 'Pump Owner', email: 'rajesh@hpfuels.com', password: 'Owner@123', color: 'text-blue-400' },
        { label: 'Customer', email: 'customer1.hpfuelslaxmi@fuelsync.demo', password: 'Customer@123', color: 'text-emerald-400' },
    ];

    return (
        <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4">
            <div className="fixed inset-0 overflow-hidden pointer-events-none">
                <div className="absolute top-1/4 right-1/4 w-64 h-64 bg-orange-500/5 rounded-full blur-3xl" />
                <div className="absolute bottom-1/4 left-1/4 w-96 h-96 bg-violet-500/5 rounded-full blur-3xl" />
            </div>

            <div className="w-full max-w-md relative z-10">
                {/* Logo */}
                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex flex-col items-center mb-8"
                >
                    <Link to="/" className="flex items-center gap-3">
                        <div className="w-12 h-12 bg-gradient-to-br from-orange-500 to-red-600 rounded-2xl flex items-center justify-center shadow-xl">
                            <Fuel className="w-7 h-7 text-white" />
                        </div>
                        <span className="text-2xl font-bold text-white">FuelSync</span>
                    </Link>
                    <p className="text-slate-400 text-sm mt-2">Sign in to your account</p>
                </motion.div>

                {/* Card */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="bg-slate-900 border border-slate-800 rounded-2xl p-8 shadow-xl"
                >
                    <h2 className="text-xl font-bold text-white mb-6">Welcome back</h2>

                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-300 mb-1.5">Email Address</label>
                            <input
                                type="email"
                                value={email}
                                onChange={(e) => { setEmail(e.target.value); setError(''); }}
                                placeholder="you@example.com"
                                autoComplete="email"
                                className="w-full bg-slate-800 border border-slate-700 text-white placeholder-slate-500 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500 transition-all"
                            />
                        </div>
                        <div>
                            <div className="flex items-center justify-between mb-1.5">
                                <label className="block text-sm font-medium text-slate-300">Password</label>
                                <Link to="/forgot-password" className="text-xs text-orange-400 hover:text-orange-300">Forgot password?</Link>
                            </div>
                            <div className="relative">
                                <input
                                    type={showPassword ? 'text' : 'password'}
                                    value={password}
                                    onChange={(e) => { setPassword(e.target.value); setError(''); }}
                                    placeholder="Your password"
                                    autoComplete="current-password"
                                    className="w-full bg-slate-800 border border-slate-700 text-white placeholder-slate-500 rounded-xl px-4 py-3 pr-12 text-sm focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500 transition-all"
                                />
                                <button type="button" onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200">
                                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                </button>
                            </div>
                        </div>

                        {error && (
                            <div className="p-3 bg-red-500/10 border border-red-500/30 rounded-xl">
                                <p className="text-red-400 text-sm">{error}</p>
                            </div>
                        )}

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-orange-500 hover:bg-orange-600 disabled:opacity-60 text-white py-3 rounded-xl font-semibold flex items-center justify-center gap-2 transition-all duration-200 shadow-lg shadow-orange-500/25"
                        >
                            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Sign In'}
                        </button>
                    </form>

                    <p className="text-center text-slate-500 text-sm mt-6">
                        New pump owner?{' '}
                        <Link to="/register" className="text-orange-400 hover:text-orange-300 font-medium">Register your pump</Link>
                    </p>
                </motion.div>

                {/* Demo Accounts */}
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.3 }}
                    className="mt-6 bg-slate-900/50 border border-slate-800 rounded-2xl p-5"
                >
                    <div className="flex items-center gap-2 mb-3">
                        <Shield className="w-4 h-4 text-slate-400" />
                        <p className="text-slate-400 text-xs font-medium">DEMO ACCOUNTS (click to fill)</p>
                    </div>
                    <div className="space-y-2">
                        {demoAccounts.map((account) => (
                            <button
                                key={account.label}
                                onClick={() => { setEmail(account.email); setPassword(account.password); setError(''); }}
                                className="w-full flex items-center justify-between px-3 py-2.5 bg-slate-800 hover:bg-slate-700 rounded-xl transition-colors text-left"
                            >
                                <div>
                                    <span className={`text-xs font-semibold ${account.color}`}>{account.label}</span>
                                    <p className="text-slate-500 text-xs">{account.email}</p>
                                </div>
                                <span className="text-slate-600 text-xs">Click to fill</span>
                            </button>
                        ))}
                    </div>
                </motion.div>
            </div>
        </div>
    );
};

export default Login;
