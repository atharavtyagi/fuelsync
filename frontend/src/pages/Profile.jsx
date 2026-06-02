import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import api from '../api/index';
import { submitProfileChangeRequest, getMyProfileRequest } from '../api/transactions';
import {
    User, Phone, MapPin, Mail, Save, Edit3,
    Copy, Tag, CheckCircle, Loader2, Shield,
    Building2, Crown, Clock, Camera, X, AlertTriangle, Send,
    FileText, Fuel
} from 'lucide-react';

const inputCls = (editable) =>
    `w-full bg-slate-800 border text-white rounded-xl px-4 py-3 text-sm focus:outline-none transition-colors placeholder-slate-500 ${
        editable
            ? 'border-slate-600 focus:border-orange-500 cursor-text'
            : 'border-slate-800 cursor-default opacity-70'
    }`;

const Field = ({ icon: Icon, label, name, value, onChange, disabled, type = 'text', placeholder = '' }) => (
    <div>
        <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">{label}</label>
        <div className="relative">
            <Icon className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 flex-shrink-0" />
            <input
                type={type}
                name={name}
                value={value}
                onChange={onChange}
                disabled={disabled}
                placeholder={placeholder}
                className={`${inputCls(!disabled)} pl-10`}
            />
        </div>
    </div>
);

const planColors = {
    Starter:    { badge: 'bg-slate-700/50 text-slate-300 border-slate-600',   glow: '#64748b' },
    Standard:   { badge: 'bg-blue-500/15 text-blue-400 border-blue-500/30',    glow: '#3b82f6' },
    Enterprise: { badge: 'bg-orange-500/15 text-orange-400 border-orange-500/30', glow: '#f97316' },
};

const Profile = () => {
    const { user: authUser, pump, isCustomer } = useAuth();

    const [profile, setProfile] = useState({
        name: '', email: '', phone: '', address: '', bio: '', referralCode: ''
    });
    const [pumpDetails, setPumpDetails] = useState(null);
    const [isEditing, setIsEditing]     = useState(false);
    const [loading, setLoading]         = useState(true);
    const [saving, setSaving]           = useState(false);
    const [success, setSuccess]         = useState('');
    const [error, setError]             = useState('');
    const [copied, setCopied]           = useState('');
    const [pendingRequest, setPendingRequest] = useState(null);  // for customers

    const themeColor = pump?.themeColor || '#15803d';
    const plan       = pump?.subscriptionPlan || 'Starter';
    const planCfg    = planColors[plan] || planColors.Starter;
    const initials   = profile.name
        ? profile.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()
        : '?';

    useEffect(() => {
        const fetchData = async () => {
            try {
                const { data } = await api.get('/users/profile');
                setProfile({
                    name:         data.name         || '',
                    email:        data.email        || '',
                    phone:        data.phone        || '',
                    address:      data.address      || '',
                    bio:          data.bio          || '',
                    referralCode: data.referralCode || '',
                });

                if (authUser?.role === 'owner') {
                    try {
                        const { data: pumpData } = await api.get('/pump/me');
                        setPumpDetails(pumpData);
                    } catch (err) {
                        console.error('Error fetching pump details:', err);
                    }
                }

                // Fetch pending change request for customers
                if (authUser?.role === 'customer') {
                    try {
                        const { data: reqData } = await getMyProfileRequest();
                        setPendingRequest(reqData.request || null);
                    } catch { /* no request */ }
                }
            } catch (e) { console.error(e); }
            finally { setLoading(false); }
        };
        if (authUser) fetchData();
    }, [authUser]);

    const handleChange = e => setProfile(p => ({ ...p, [e.target.name]: e.target.value }));

    const handleSave = async e => {
        e.preventDefault();
        setSaving(true);
        setError('');
        try {
            if (isCustomer) {
                // Customers submit a change request — owner must approve
                await submitProfileChangeRequest({
                    name:    profile.name,
                    phone:   profile.phone,
                    address: profile.address,
                    bio:     profile.bio,
                });
                setSuccess('Change request submitted! Waiting for owner approval.');
                // Refresh pending request state
                const { data: reqData } = await getMyProfileRequest();
                setPendingRequest(reqData.request || null);
            } else {
                // Owners/staff update directly
                const { data } = await api.put('/users/profile', profile);
                const updated = { ...authUser, ...data, token: authUser.token };
                localStorage.setItem('userInfo', JSON.stringify(updated));
                setSuccess('Profile updated successfully!');
            }
            setIsEditing(false);
            setTimeout(() => setSuccess(''), 4000);
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to save changes');
        } finally { setSaving(false); }
    };

    const handleCopy = async (text, key) => {
        await navigator.clipboard.writeText(text);
        setCopied(key);
        setTimeout(() => setCopied(''), 2000);
    };

    const handleCancel = () => { setIsEditing(false); setError(''); };

    if (loading) return (
        <div className="flex items-center justify-center h-64">
            <Loader2 className="w-8 h-8 animate-spin" style={{ color: themeColor }} />
        </div>
    );

    return (
        <div className="max-w-3xl mx-auto space-y-5">

            {/* ── Alerts ── */}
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
                        className="flex items-center gap-3 p-4 bg-red-500/10 border border-red-500/20 rounded-2xl">
                        <X className="w-5 h-5 text-red-400 flex-shrink-0" />
                        <p className="text-red-400 text-sm font-medium">{error}</p>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* ── Pending Request Banner (customers only) ── */}
            {isCustomer && pendingRequest && (
                <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}
                    className={`flex items-start gap-3 p-4 rounded-2xl border ${
                        pendingRequest.status === 'pending'  ? 'bg-yellow-500/10 border-yellow-500/20' :
                        pendingRequest.status === 'approved' ? 'bg-emerald-500/10 border-emerald-500/20' :
                                                               'bg-red-500/10 border-red-500/20'
                    }`}>
                    {pendingRequest.status === 'pending'  && <Clock       className="w-5 h-5 text-yellow-400 flex-shrink-0 mt-0.5" />}
                    {pendingRequest.status === 'approved' && <CheckCircle className="w-5 h-5 text-emerald-400 flex-shrink-0 mt-0.5" />}
                    {pendingRequest.status === 'rejected' && <AlertTriangle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />}
                    <div>
                        <p className={`text-sm font-semibold ${
                            pendingRequest.status === 'pending'  ? 'text-yellow-400' :
                            pendingRequest.status === 'approved' ? 'text-emerald-400' : 'text-red-400'
                        }`}>
                            {pendingRequest.status === 'pending'  && 'Profile change pending approval'}
                            {pendingRequest.status === 'approved' && 'Profile change approved!'}
                            {pendingRequest.status === 'rejected' && 'Profile change rejected'}
                        </p>
                        <p className="text-slate-400 text-xs mt-0.5">
                            {pendingRequest.status === 'pending'  && `Submitted on ${new Date(pendingRequest.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}. Waiting for pump owner to review.`}
                            {pendingRequest.status === 'approved' && `Approved on ${new Date(pendingRequest.reviewedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}. Your profile has been updated.`}
                            {pendingRequest.status === 'rejected' && `Reason: ${pendingRequest.rejectionReason || 'No reason provided.'} You can submit a new request.`}
                        </p>
                    </div>
                </motion.div>
            )}

            {/* ── Profile Hero Card ── */}
            <div className="bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden">
                {/* Cover banner */}
                <div className="h-36 relative"
                    style={{ background: `linear-gradient(135deg, ${themeColor}40 0%, ${themeColor}10 50%, #0f172a 100%)` }}>
                    {/* Decorative grid */}
                    <div className="absolute inset-0 opacity-10"
                        style={{ backgroundImage: `linear-gradient(${themeColor} 1px, transparent 1px), linear-gradient(90deg, ${themeColor} 1px, transparent 1px)`, backgroundSize: '30px 30px' }} />
                    <div className="absolute top-4 right-4">
                        <button onClick={() => isEditing ? handleCancel() : setIsEditing(true)}
                            disabled={isCustomer && pendingRequest?.status === 'pending'}
                            title={isCustomer && pendingRequest?.status === 'pending' ? 'You have a pending request — wait for owner approval' : ''}
                            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all disabled:opacity-40 disabled:cursor-not-allowed ${
                                isEditing
                                    ? 'bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700'
                                    : 'text-white shadow-lg hover:opacity-90'
                            }`}
                            style={!isEditing ? { backgroundColor: themeColor, boxShadow: `0 4px 15px ${themeColor}40` } : {}}>
                            {isEditing ? <><X className="w-4 h-4" /> Cancel</> : <><Edit3 className="w-4 h-4" /> Edit Profile</>}
                        </button>
                    </div>
                </div>

                {/* Avatar + identity */}
                <div className="px-4 sm:px-8 pb-7">
                    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 -mt-14 mb-6">
                        {/* Avatar */}
                        <div className="relative self-start">
                            <div className="w-24 h-24 rounded-2xl border-4 border-slate-900 flex items-center justify-center text-3xl font-extrabold text-white shadow-xl"
                                style={{ backgroundColor: themeColor }}>
                                {initials}
                            </div>
                            {isEditing && (
                                <div className="absolute -bottom-1 -right-1 w-7 h-7 bg-slate-700 border-2 border-slate-900 rounded-lg flex items-center justify-center cursor-pointer hover:bg-slate-600 transition-colors"
                                    title="Upload photo (coming soon)">
                                    <Camera className="w-3.5 h-3.5 text-slate-300" />
                                </div>
                            )}
                        </div>

                        {/* Name + meta */}
                        <div className="flex-1 sm:ml-5 mb-1 w-full text-left">
                            <h2 className="text-xl font-bold text-white leading-tight break-words">{profile.name || 'Your Name'}</h2>
                            <p className="text-slate-400 text-sm break-all">{profile.email}</p>
                            <div className="flex items-center gap-2 mt-2 flex-wrap">
                                <span className={`text-xs px-2.5 py-1 rounded-lg font-semibold border capitalize ${planCfg.badge}`}>
                                    <Crown className="w-3 h-3 inline mr-1" />{plan}
                                </span>
                                <span className="text-xs px-2.5 py-1 rounded-lg font-medium bg-slate-800 text-slate-400 border border-slate-700 capitalize">
                                    {authUser?.role}
                                </span>
                                {pump?.name && (
                                    <span className="text-xs px-2.5 py-1 rounded-lg font-medium bg-slate-800 text-slate-400 border border-slate-700 flex items-center gap-1">
                                        <Building2 className="w-3 h-3" />{pump.name}
                                    </span>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Form */}
                    <form onSubmit={handleSave} className="space-y-5">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <Field icon={User}   label="Full Name"     name="name"    value={profile.name}    onChange={handleChange} disabled={!isEditing} placeholder="Your full name" />
                            <Field icon={Phone}  label="Phone Number"  name="phone"   value={profile.phone}   onChange={handleChange} disabled={!isEditing} placeholder="+91 98765 43210" type="tel" />
                            <Field icon={Mail}   label="Email Address" name="email"   value={profile.email}   onChange={handleChange} disabled={!isEditing} placeholder="your@email.com" type="email" />
                            <Field icon={MapPin} label="Address"       name="address" value={profile.address} onChange={handleChange} disabled={!isEditing} placeholder="City, State" />
                        </div>

                        {/* Bio */}
                        <div>
                            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Bio</label>
                            <textarea
                                name="bio"
                                value={profile.bio}
                                onChange={handleChange}
                                disabled={!isEditing}
                                rows={3}
                                placeholder="A short note about yourself or your pump..."
                                className={`${inputCls(isEditing)} resize-none`}
                            />
                        </div>

                        {/* Save button */}
                        {isEditing && (
                            <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="flex justify-end gap-3">
                                <button type="button" onClick={handleCancel}
                                    className="px-5 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-sm font-medium transition-colors border border-slate-700">
                                    Cancel
                                </button>
                                <button type="submit" disabled={saving}
                                    className="flex items-center gap-2 px-6 py-2.5 rounded-xl text-white text-sm font-semibold transition-all disabled:opacity-50 hover:opacity-90 shadow-lg"
                                    style={{ backgroundColor: themeColor, boxShadow: `0 4px 15px ${themeColor}40` }}>
                                    {saving
                                        ? <><Loader2 className="w-4 h-4 animate-spin" /> Saving…</>
                                        : isCustomer
                                            ? <><Send className="w-4 h-4" /> Submit for Approval</>
                                            : <><Save className="w-4 h-4" /> Save Changes</>
                                    }
                                </button>
                            </motion.div>
                        )}
                    </form>
                </div>
            </div>

            {/* ── Pump Business & Registration Info (owners only) ── */}
            {authUser?.role === 'owner' && pumpDetails && (
                <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 space-y-6">
                    <div className="flex items-center gap-2 mb-4 border-b border-slate-800 pb-3">
                        <Building2 className="w-5 h-5 text-orange-500" />
                        <div>
                            <h3 className="text-white font-semibold">Business & Pump Details</h3>
                            <p className="text-slate-500 text-xs mt-0.5">Details entered during your account registration</p>
                        </div>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                        <div>
                            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Pump Name</label>
                            <div className="text-white text-sm bg-slate-800/50 rounded-xl px-4 py-2.5 border border-slate-800">
                                {pumpDetails.name || '—'}
                            </div>
                        </div>

                        <div>
                            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Oil Company</label>
                            <div className="text-white text-sm bg-slate-800/50 rounded-xl px-4 py-2.5 border border-slate-800">
                                {pumpDetails.companyName || '—'}
                            </div>
                        </div>

                        <div>
                            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">GST Number</label>
                            <div className="text-white text-sm bg-slate-800/50 rounded-xl px-4 py-2.5 border border-slate-800 font-mono uppercase">
                                {pumpDetails.gstNumber || '—'}
                            </div>
                        </div>

                        <div>
                            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">License Number</label>
                            <div className="text-white text-sm bg-slate-800/50 rounded-xl px-4 py-2.5 border border-slate-800 font-mono">
                                {pumpDetails.licenseNumber || '—'}
                            </div>
                        </div>

                        <div>
                            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Dealership Type</label>
                            <div className="text-white text-sm bg-slate-800/50 rounded-xl px-4 py-2.5 border border-slate-800">
                                {pumpDetails.dealershipType || '—'}
                            </div>
                        </div>

                        <div>
                            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Nozzles Count</label>
                            <div className="text-white text-sm bg-slate-800/50 rounded-xl px-4 py-2.5 border border-slate-800">
                                {pumpDetails.numNozzles || '—'}
                            </div>
                        </div>

                        <div>
                            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Operating Hours</label>
                            <div className="text-white text-sm bg-slate-800/50 rounded-xl px-4 py-2.5 border border-slate-800 flex items-center gap-1.5">
                                <Clock className="w-3.5 h-3.5 text-slate-500" />
                                {pumpDetails.operatingHours?.is24Hours 
                                    ? '24 Hours Open' 
                                    : `${pumpDetails.operatingHours?.opening || '06:00'} - ${pumpDetails.operatingHours?.closing || '22:00'}`
                                }
                            </div>
                        </div>

                        <div>
                            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Region / State & Pincode</label>
                            <div className="text-white text-sm bg-slate-800/50 rounded-xl px-4 py-2.5 border border-slate-800">
                                {pumpDetails.state ? `${pumpDetails.state}${pumpDetails.pincode ? ` - ${pumpDetails.pincode}` : ''}` : '—'}
                            </div>
                        </div>
                    </div>

                    <div>
                        <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Configured Fuel Types</label>
                        <div className="flex flex-wrap gap-2">
                            {pumpDetails.fuelTypes && pumpDetails.fuelTypes.length > 0 ? (
                                pumpDetails.fuelTypes.map(fuel => (
                                    <span key={fuel} className="flex items-center gap-1.5 text-xs px-3 py-1.5 bg-slate-800 border border-slate-700 text-slate-300 rounded-xl font-medium">
                                        <Fuel className="w-3.5 h-3.5 text-orange-400" />
                                        {fuel}
                                    </span>
                                ))
                            ) : (
                                <span className="text-slate-500 text-sm">No fuel types configured</span>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* ── Security Info ── */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
                <div className="flex items-center gap-2 mb-4">
                    <Shield className="w-4 h-4 text-orange-400" />
                    <h3 className="text-white font-semibold">Account Security</h3>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div className="bg-slate-800/60 rounded-xl p-4 flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-emerald-500/10 flex items-center justify-center flex-shrink-0">
                            <CheckCircle className="w-4 h-4 text-emerald-400" />
                        </div>
                        <div>
                            <p className="text-white text-sm font-medium">Email Verified</p>
                            <p className="text-slate-500 text-xs">{profile.email || '—'}</p>
                        </div>
                    </div>
                    <div className="bg-slate-800/60 rounded-xl p-4 flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-blue-500/10 flex items-center justify-center flex-shrink-0">
                            <Clock className="w-4 h-4 text-blue-400" />
                        </div>
                        <div>
                            <p className="text-white text-sm font-medium">Last Active</p>
                            <p className="text-slate-500 text-xs">Just now</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* ── Referral Code ── */}
            {profile.referralCode && (
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
                    <div className="flex items-center gap-2 mb-4">
                        <Tag className="w-4 h-4 text-orange-400" />
                        <h3 className="text-white font-semibold">Your Referral Code</h3>
                    </div>
                    <div className="flex items-center gap-3">
                        <div className="flex-1 bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 flex items-center gap-3">
                            <span className="font-mono text-lg font-bold tracking-[0.2em]" style={{ color: themeColor }}>
                                {profile.referralCode}
                            </span>
                        </div>
                        <button onClick={() => handleCopy(profile.referralCode, 'ref')}
                            className={`flex items-center gap-2 px-4 py-3 rounded-xl text-sm font-semibold transition-all ${
                                copied === 'ref' ? 'bg-emerald-500 text-white' : 'bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700'
                            }`}>
                            {copied === 'ref' ? <><CheckCircle className="w-4 h-4" /> Copied!</> : <><Copy className="w-4 h-4" /> Copy</>}
                        </button>
                    </div>
                    <p className="text-slate-500 text-xs mt-3">
                        Share this code with customers to earn bonus loyalty points when they sign up.
                    </p>
                </div>
            )}
        </div>
    );
};

export default Profile;
