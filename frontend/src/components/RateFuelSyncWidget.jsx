import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { submitPlatformFeedback } from '../api/transactions';
import { Star, X, CheckCircle, AlertTriangle, Loader2, Zap, MessageSquarePlus } from 'lucide-react';

const CATEGORIES = ['UI/UX', 'Performance', 'Features', 'Pricing', 'Support', 'Bug Report', 'Other'];

const RATING_LABELS = { 1: 'Poor', 2: 'Fair', 3: 'Good', 4: 'Great', 5: 'Excellent' };

const RateFuelSyncWidget = ({ themeColor = '#f97316' }) => {
    const { user } = useAuth();
    const [open,     setOpen]     = useState(false);
    const [rating,   setRating]   = useState(0);
    const [hover,    setHover]    = useState(0);
    const [category, setCategory] = useState('UI/UX');
    const [comment,  setComment]  = useState('');
    const [loading,  setLoading]  = useState(false);
    const [success,  setSuccess]  = useState(false);
    const [error,    setError]    = useState('');

    const reset = () => {
        setRating(0); setHover(0); setCategory('UI/UX'); setComment('');
        setError(''); setSuccess(false);
    };

    const close = () => { setOpen(false); reset(); };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const isBugOrSupport = ['Bug Report', 'Support'].includes(category);
        if (!isBugOrSupport && rating === 0) { setError('Please select a star rating'); return; }
        if (!comment.trim()) { setError('Please write a comment'); return; }
        setLoading(true); setError('');
        try {
            await submitPlatformFeedback({
                rating: rating > 0 ? rating : undefined,
                category,
                comment: comment.trim()
            });
            setSuccess(true);
            setTimeout(() => close(), 2000);
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to submit. Please try again.');
        } finally { setLoading(false); }
    };

    return (
        <>
            {/* Widget card */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ backgroundColor: themeColor + '20' }}>
                        <Zap className="w-5 h-5" style={{ color: themeColor }} />
                    </div>
                    <div>
                        <p className="text-white font-semibold text-sm">Rate FuelSync</p>
                        <p className="text-slate-400 text-xs mt-0.5">Help us improve the platform</p>
                    </div>
                </div>
                <button onClick={() => setOpen(true)}
                    className="flex items-center gap-2 px-4 py-2 rounded-xl text-white text-xs font-semibold transition-all hover:opacity-90 flex-shrink-0"
                    style={{ backgroundColor: themeColor }}>
                    <MessageSquarePlus className="w-3.5 h-3.5" /> Give Feedback
                </button>
            </div>

            {/* Modal */}
            <AnimatePresence>
                {open && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                        className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
                        onClick={close}>
                        <motion.div initial={{ scale: 0.95, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.95, opacity: 0 }}
                            onClick={e => e.stopPropagation()}
                            className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-md shadow-2xl overflow-hidden">

                            {/* Header */}
                            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800">
                                <div className="flex items-center gap-2.5">
                                    <div className="w-8 h-8 rounded-xl flex items-center justify-center" style={{ backgroundColor: themeColor + '20' }}>
                                        <Zap className="w-4 h-4" style={{ color: themeColor }} />
                                    </div>
                                    <div>
                                        <p className="text-white font-bold text-sm">Rate FuelSync Platform</p>
                                        <p className="text-slate-500 text-xs">Your feedback goes to our team</p>
                                    </div>
                                </div>
                                <button onClick={close} className="p-1.5 text-slate-500 hover:text-white hover:bg-slate-800 rounded-lg transition-colors">
                                    <X className="w-4 h-4" />
                                </button>
                            </div>

                            {success ? (
                                /* Success state */
                                <div className="flex flex-col items-center justify-center py-12 px-6 text-center">
                                    <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', bounce: 0.5 }}>
                                        <CheckCircle className="w-16 h-16 text-emerald-400 mx-auto mb-4" />
                                    </motion.div>
                                    <p className="text-white text-lg font-bold">Thank you! 🙏</p>
                                    <p className="text-slate-400 text-sm mt-1">Your feedback helps us make FuelSync better for everyone.</p>
                                </div>
                            ) : (
                                <form onSubmit={handleSubmit} className="px-6 py-5 space-y-5">

                                    {/* Error */}
                                    <AnimatePresence>
                                        {error && (
                                            <motion.div initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                                                className="flex items-center gap-2 p-3 bg-red-500/10 border border-red-500/20 rounded-xl">
                                                <AlertTriangle className="w-4 h-4 text-red-400 flex-shrink-0" />
                                                <p className="text-red-400 text-sm">{error}</p>
                                            </motion.div>
                                        )}
                                    </AnimatePresence>

                                    {/* Star rating */}
                                    <div>
                                        <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">
                                            Overall Rating {['Bug Report', 'Support'].includes(category) && <span className="text-slate-500 font-normal lowercase">(optional)</span>}
                                        </p>
                                        <div className="flex gap-2 items-center">
                                            {[1,2,3,4,5].map(s => (
                                                <button key={s} type="button"
                                                    onMouseEnter={() => setHover(s)}
                                                    onMouseLeave={() => setHover(0)}
                                                    onClick={() => setRating(s)}
                                                    className="transition-transform hover:scale-110 focus:outline-none">
                                                    <Star className="w-9 h-9 transition-colors"
                                                        fill={s <= (hover || rating) ? '#fbbf24' : 'none'}
                                                        stroke={s <= (hover || rating) ? '#fbbf24' : '#475569'} />
                                                </button>
                                            ))}
                                            {(hover || rating) > 0 && (
                                                <motion.span initial={{ opacity: 0, x: -4 }} animate={{ opacity: 1, x: 0 }}
                                                    className="text-sm font-semibold ml-1"
                                                    style={{ color: themeColor }}>
                                                    {RATING_LABELS[hover || rating]}
                                                </motion.span>
                                            )}
                                        </div>
                                    </div>

                                    {/* Category */}
                                    <div>
                                        <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Category</p>
                                        <div className="flex flex-wrap gap-2">
                                            {CATEGORIES.map(c => (
                                                <button key={c} type="button" onClick={() => setCategory(c)}
                                                    className={`px-3 py-1.5 rounded-xl text-xs font-medium border transition-all ${category === c ? 'text-white border-transparent' : 'text-slate-400 border-slate-700 bg-slate-800 hover:text-white'}`}
                                                    style={category === c ? { backgroundColor: themeColor } : {}}>
                                                    {c}
                                                </button>
                                            ))}
                                        </div>
                                    </div>

                                    {/* Comment */}
                                    <div>
                                        <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">Your Feedback</p>
                                        <textarea rows={3} required value={comment} onChange={e => setComment(e.target.value)}
                                            className="w-full bg-slate-800 border border-slate-700 text-white rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-orange-500 transition-colors placeholder-slate-500 resize-none"
                                            placeholder="What do you love? What can we improve? Any bugs?" />
                                        <p className="text-slate-600 text-xs mt-1 text-right">{comment.length}/1000</p>
                                    </div>

                                    <div className="flex gap-3">
                                        <button type="button" onClick={close}
                                            className="flex-1 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-sm font-medium border border-slate-700 transition-colors">
                                            Cancel
                                        </button>
                                        <button type="submit" disabled={loading}
                                            className="flex-1 py-2.5 rounded-xl text-white text-sm font-semibold disabled:opacity-50 flex items-center justify-center gap-2 hover:opacity-90 transition-opacity"
                                            style={{ backgroundColor: themeColor }}>
                                            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle className="w-4 h-4" />}
                                            Submit Feedback
                                        </button>
                                    </div>
                                </form>
                            )}
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </>
    );
};

export default RateFuelSyncWidget;
