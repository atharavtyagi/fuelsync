import { useState, useEffect } from 'react';
import { AlertTriangle, CheckCircle, Clock, MessageSquare, Loader2, Trash2, Eye, RefreshCw } from 'lucide-react';
import { getAllPlatformFeedback, markPlatformFeedbackRead, deletePlatformFeedback } from '../api/transactions';
import { motion, AnimatePresence } from 'framer-motion';

const priorityStyle = {
    high:   'bg-red-500/10 text-red-400 border border-red-500/20',
    medium: 'bg-yellow-500/10 text-yellow-400 border border-yellow-500/20',
    low:    'bg-slate-800 text-slate-400 border border-slate-700',
};

const getPriority = (rating) => {
    if (rating <= 2) return 'high';
    if (rating === 3) return 'medium';
    return 'low';
};

export default function SAIssues() {
    const [feedbacks, setFeedbacks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState(null);

    const fetchIssues = async () => {
        setLoading(true);
        try {
            // Fetch platform feedbacks (issues are a subset of platform feedbacks)
            const { data } = await getAllPlatformFeedback({ limit: 100 });
            // Filter categories related to bugs/support issues
            const filtered = (data.feedbacks || []).filter(fb =>
                ['Bug Report', 'Support', 'Performance'].includes(fb.category)
            );
            setFeedbacks(filtered);
        } catch (e) {
            console.error('Failed to load reported issues:', e);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchIssues();
    }, []);

    const handleResolve = async (id) => {
        setActionLoading(id + '-resolve');
        try {
            await markPlatformFeedbackRead(id);
            setFeedbacks(prev => prev.map(fb => fb._id === id ? { ...fb, isRead: true } : fb));
        } catch (e) {
            console.error(e);
        } finally {
            setActionLoading(null);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Delete this issue ticket?')) return;
        setActionLoading(id + '-delete');
        try {
            await deletePlatformFeedback(id);
            setFeedbacks(prev => prev.filter(fb => fb._id !== id));
        } catch (e) {
            console.error(e);
        } finally {
            setActionLoading(null);
        }
    };

    const openIssues = feedbacks.filter(fb => !fb.isRead);
    const resolvedIssues = feedbacks.filter(fb => fb.isRead);

    return (
        <div className="min-h-screen bg-slate-950 p-6">
            <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-white">Reported Issues</h1>
                    <p className="text-slate-400 text-sm mt-1">Bugs, performance complaints, and support tickets from platform users</p>
                </div>
                <div className="flex items-center gap-3">
                    <button onClick={fetchIssues}
                        className="flex items-center justify-center p-2.5 bg-slate-900 hover:bg-slate-800 text-slate-300 rounded-xl border border-slate-800 transition-colors">
                        <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                    </button>
                    <div className="flex gap-2">
                        <div className="px-3 py-1.5 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-xs font-semibold">
                            {openIssues.length} Open
                        </div>
                        <div className="px-3 py-1.5 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-emerald-400 text-xs font-semibold">
                            {resolvedIssues.length} Resolved
                        </div>
                    </div>
                </div>
            </div>

            {loading ? (
                <div className="flex justify-center items-center h-48">
                    <Loader2 className="w-8 h-8 animate-spin text-orange-500" />
                </div>
            ) : feedbacks.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-48 text-slate-500 bg-slate-900 border border-slate-800 rounded-2xl p-6">
                    <CheckCircle className="w-12 h-12 text-emerald-500 mb-3" />
                    <p className="text-white font-medium">All issues resolved!</p>
                    <p className="text-sm mt-1 text-slate-500">No bugs or support tickets reported.</p>
                </div>
            ) : (
                <div className="space-y-4 max-w-4xl">
                    <AnimatePresence initial={false}>
                        {feedbacks.map(issue => {
                            const priority = getPriority(issue.rating);
                            const isResolved = issue.isRead;
                            return (
                                <motion.div key={issue._id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95 }}
                                    className={`bg-slate-900 border rounded-2xl p-5 hover:border-slate-800 transition-all ${isResolved ? 'border-slate-800 opacity-60' : 'border-slate-800/80 shadow-md'}`}>
                                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                                        <div className="flex items-start gap-3 flex-1 min-w-0">
                                            <div className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 ${isResolved ? 'bg-emerald-500/10' : 'bg-red-500/10'}`}>
                                                {isResolved ? (
                                                    <CheckCircle className="w-4 h-4 text-emerald-400" />
                                                ) : (
                                                    <AlertTriangle className="w-4 h-4 text-red-400" />
                                                )}
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <div className="flex flex-wrap items-center gap-2 mb-1.5">
                                                    <span className="text-white font-semibold text-sm">
                                                        {issue.pumpId?.name || (issue.userRole === 'owner' ? 'Pump Owner' : 'App User')}
                                                    </span>
                                                    <span className="text-slate-500 text-xs">
                                                        by {issue.userId?.name || 'Unknown'} ({issue.userId?.email || '—'})
                                                    </span>
                                                    <span className={`text-xs px-2 py-0.5 rounded-md font-semibold capitalize ${priorityStyle[priority]}`}>
                                                        {priority} Priority
                                                    </span>
                                                    <span className="text-xs px-2 py-0.5 rounded-md bg-slate-800 border border-slate-700 text-slate-400 font-medium">
                                                        {issue.category}
                                                    </span>
                                                </div>
                                                <p className="text-slate-300 text-sm leading-relaxed">{issue.comment}</p>
                                                <div className="flex items-center gap-1.5 text-slate-500 text-xs mt-3">
                                                    <Clock className="w-3.5 h-3.5" />
                                                    {new Date(issue.createdAt).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}
                                                </div>
                                            </div>
                                        </div>

                                        <div className="flex sm:flex-col gap-2 flex-shrink-0 self-end sm:self-start">
                                            {!isResolved && (
                                                <button onClick={() => handleResolve(issue._id)}
                                                    disabled={actionLoading === issue._id + '-resolve'}
                                                    className="px-3.5 py-1.5 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 disabled:opacity-50">
                                                    {actionLoading === issue._id + '-resolve' ? (
                                                        <Loader2 className="w-3 h-3 animate-spin" />
                                                    ) : (
                                                        <CheckCircle className="w-3.5 h-3.5" />
                                                    )}
                                                    Resolve
                                                </button>
                                            )}
                                            <button onClick={() => handleDelete(issue._id)}
                                                disabled={actionLoading === issue._id + '-delete'}
                                                className="px-3.5 py-1.5 bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/25 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 disabled:opacity-50">
                                                {actionLoading === issue._id + '-delete' ? (
                                                    <Loader2 className="w-3 h-3 animate-spin" />
                                                ) : (
                                                    <Trash2 className="w-3.5 h-3.5" />
                                                )}
                                                Delete
                                            </button>
                                        </div>
                                    </div>
                                </motion.div>
                            );
                        })}
                    </AnimatePresence>
                </div>
            )}
        </div>
    );
}
