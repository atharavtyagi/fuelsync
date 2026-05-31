import { useState, useEffect, useRef } from 'react';
import { AlertTriangle, CheckCircle, Clock, MessageSquare, Loader2, Trash2, RefreshCw, Send, X, Shield, User } from 'lucide-react';
import { getAllPlatformFeedback, deletePlatformFeedback, getTicketById, addTicketComment, resolveTicket } from '../api/transactions';
import { motion, AnimatePresence } from 'framer-motion';

const priorityStyle = {
    high:   'bg-red-500/10 text-red-400 border border-red-500/20',
    medium: 'bg-yellow-500/10 text-yellow-400 border border-yellow-500/20',
    low:    'bg-slate-800 text-slate-400 border border-slate-700',
};

const getPriority = (rating) => {
    if (rating === undefined || rating === null || rating === 0) return 'medium';
    if (rating <= 2) return 'high';
    if (rating === 3) return 'medium';
    return 'low';
};

export default function SAIssues() {
    const [feedbacks, setFeedbacks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState(null);

    // Comments/Thread Drawer state
    const [activeTicket, setActiveTicket] = useState(null);
    const [commentText, setCommentText] = useState('');
    const [sendLoading, setSendLoading] = useState(false);
    const commentsEndRef = useRef(null);

    // Resolution comment modal state
    const [resolvingTicketId, setResolvingTicketId] = useState(null);
    const [resolutionText, setResolutionText] = useState('Fixed');

    const fetchIssues = async (silent = false) => {
        if (!silent) setLoading(true);
        try {
            const { data } = await getAllPlatformFeedback({ onlyIssues: 'true', limit: 100 });
            setFeedbacks(data.feedbacks || []);
        } catch (e) {
            console.error('Failed to load reported issues:', e);
        } finally {
            if (!silent) setLoading(false);
        }
    };

    useEffect(() => {
        fetchIssues();
    }, []);

    // Scroll to bottom of chat when active ticket updates or comments change
    useEffect(() => {
        if (activeTicket) {
            commentsEndRef.current?.scrollIntoView({ behavior: 'smooth' });
        }
    }, [activeTicket]);

    const handleResolve = async (e) => {
        if (e) e.preventDefault();
        if (!resolvingTicketId) return;
        setActionLoading(resolvingTicketId + '-resolve');
        try {
            const { data } = await resolveTicket(resolvingTicketId, { comment: resolutionText.trim() });
            const updatedTicket = data.feedback || data;

            setFeedbacks(prev => prev.map(fb => fb._id === resolvingTicketId ? { ...fb, isRead: true, status: 'resolved', comments: updatedTicket.comments } : fb));
            if (activeTicket && activeTicket._id === resolvingTicketId) {
                setActiveTicket(updatedTicket);
            }
            setResolvingTicketId(null);
            setResolutionText('Fixed');
        } catch (err) {
            console.error(err);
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
            if (activeTicket && activeTicket._id === id) {
                setActiveTicket(null);
            }
        } catch (e) {
            console.error(e);
        } finally {
            setActionLoading(null);
        }
    };

    const handleOpenThread = async (id) => {
        setActionLoading(id + '-thread');
        try {
            const { data } = await getTicketById(id);
            setActiveTicket(data);
        } catch (e) {
            console.error('Failed to load ticket thread:', e);
        } finally {
            setActionLoading(null);
        }
    };

    const handleSendComment = async (e) => {
        e.preventDefault();
        if (!commentText.trim()) return;
        setSendLoading(true);
        try {
            const { data } = await addTicketComment(activeTicket._id, commentText.trim());
            setActiveTicket(data);
            setCommentText('');
            // Silent refresh of the list
            fetchIssues(true);
        } catch (err) {
            console.error('Failed to post comment:', err);
        } finally {
            setSendLoading(false);
        }
    };

    const openIssues = feedbacks.filter(fb => fb.status !== 'resolved' && !fb.isRead);
    const resolvedIssues = feedbacks.filter(fb => fb.status === 'resolved' || fb.isRead);

    return (
        <div className="min-h-screen bg-slate-950 p-6">
            <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-white">Reported Issues</h1>
                    <p className="text-slate-400 text-sm mt-1">Bugs and support tickets reported by platform users</p>
                </div>
                <div className="flex items-center gap-3">
                    <button onClick={() => fetchIssues()}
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
                    <p className="text-sm mt-1 text-slate-500">No active support tickets or bug reports.</p>
                </div>
            ) : (
                <div className="space-y-4 max-w-4xl">
                    <AnimatePresence initial={false}>
                        {feedbacks.map(issue => {
                            const priority = getPriority(issue.rating);
                            const isResolved = issue.status === 'resolved' || issue.isRead;
                            return (
                                <motion.div key={issue._id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95 }}
                                    className={`bg-slate-900 border rounded-2xl p-5 hover:border-slate-850 transition-all ${isResolved ? 'border-slate-850 opacity-60' : 'border-slate-800/80 shadow-md'}`}>
                                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                                        <div className="flex items-start gap-4 flex-1 min-w-0">
                                            <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${isResolved ? 'bg-emerald-500/10' : 'bg-red-500/10'}`}>
                                                {isResolved ? (
                                                    <CheckCircle className="w-5 h-5 text-emerald-400" />
                                                ) : (
                                                    <AlertTriangle className="w-5 h-5 text-red-400 animate-pulse" />
                                                )}
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <div className="flex flex-wrap items-center gap-2 mb-1.5">
                                                    <span className="text-white font-bold text-sm">
                                                        {issue.pumpId?.name || (issue.userRole === 'owner' ? 'Pump Owner' : 'App User')}
                                                    </span>
                                                    <span className="text-slate-500 text-xs">
                                                        by {issue.userId?.name || 'Unknown'}
                                                    </span>
                                                    <span className={`text-xs px-2 py-0.5 rounded-md font-semibold capitalize ${priorityStyle[priority]}`}>
                                                        {priority} Priority
                                                    </span>
                                                    <span className="text-xs px-2 py-0.5 rounded-md bg-slate-800 border border-slate-700 text-slate-400 font-medium">
                                                        {issue.category}
                                                    </span>
                                                    {issue.ticketNumber && (
                                                        <span className="text-[10px] font-mono text-slate-500">
                                                            #{issue.ticketNumber}
                                                        </span>
                                                    )}
                                                    {issue.comments?.length > 0 && (
                                                        <span className="text-xs px-2 py-0.5 rounded-md bg-orange-500/15 border border-orange-500/30 text-orange-400 font-medium flex items-center gap-1">
                                                            <MessageSquare className="w-3 h-3" /> {issue.comments.length} replies
                                                        </span>
                                                    )}
                                                </div>
                                                <p className="text-slate-300 text-sm leading-relaxed line-clamp-2">{issue.comment}</p>
                                                <div className="flex items-center gap-1.5 text-slate-500 text-xs mt-3">
                                                    <Clock className="w-3.5 h-3.5" />
                                                    {new Date(issue.createdAt).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}
                                                </div>
                                            </div>
                                        </div>

                                        <div className="flex sm:flex-col gap-2 flex-shrink-0 self-end sm:self-start">
                                            <button onClick={() => handleOpenThread(issue._id)}
                                                disabled={actionLoading === issue._id + '-thread'}
                                                className="px-3.5 py-1.5 bg-orange-500/10 hover:bg-orange-500/20 text-orange-400 border border-orange-500/30 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 disabled:opacity-50">
                                                {actionLoading === issue._id + '-thread' ? (
                                                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                                ) : (
                                                    <MessageSquare className="w-3.5 h-3.5" />
                                                )}
                                                View Discussion
                                            </button>
                                            {!isResolved && (
                                                <button onClick={() => { setResolvingTicketId(issue._id); setResolutionText('Fixed'); }}
                                                    disabled={actionLoading === issue._id + '-resolve'}
                                                    className="px-3.5 py-1.5 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 disabled:opacity-50">
                                                    {actionLoading === issue._id + '-resolve' ? (
                                                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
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
                                                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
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

            {/* Dynamic Conversation / Chat Modal */}
            <AnimatePresence>
                {activeTicket && (
                    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 flex items-center justify-end" onClick={() => setActiveTicket(null)}>
                        <motion.div initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={{ type: 'tween', duration: 0.3 }}
                            onClick={e => e.stopPropagation()}
                            className="bg-slate-900 border-l border-slate-800 w-full max-w-lg h-screen flex flex-col shadow-2xl">
                            
                            {/* Modal Header */}
                            <div className="p-5 border-b border-slate-800 flex justify-between items-center bg-slate-900/90 backdrop-blur-md">
                                <div>
                                    <div className="flex items-center gap-2">
                                        <span className="text-white font-bold text-base">{activeTicket.pumpId?.name || 'Platform Ticket'}</span>
                                        {activeTicket.ticketNumber && (
                                            <span className="text-xs font-mono text-slate-400">
                                                #{activeTicket.ticketNumber}
                                            </span>
                                        )}
                                        <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wider ${activeTicket.status === 'resolved' ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30' : 'bg-red-500/15 text-red-400 border border-red-500/30'}`}>
                                            {activeTicket.status || 'open'}
                                        </span>
                                    </div>
                                    <p className="text-slate-400 text-xs mt-0.5">by {activeTicket.userId?.name} · {activeTicket.category}</p>
                                </div>
                                <div className="flex items-center gap-2">
                                    {activeTicket.status !== 'resolved' && (
                                        <button onClick={() => { setResolvingTicketId(activeTicket._id); setResolutionText('Fixed'); }}
                                            className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-semibold flex items-center gap-1 transition-colors">
                                            <CheckCircle className="w-3.5 h-3.5" /> Resolve Ticket
                                        </button>
                                    )}
                                    <button onClick={() => setActiveTicket(null)} className="p-2 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white transition-colors">
                                        <X className="w-5 h-5" />
                                    </button>
                                </div>
                            </div>

                            {/* Conversation Scroll Area */}
                            <div className="flex-1 overflow-y-auto p-5 space-y-4">
                                {/* Ticket summary / first message */}
                                <div className="bg-slate-800/40 border border-slate-800 rounded-2xl p-4 flex gap-3">
                                    <div className="w-8 h-8 rounded-lg bg-orange-500/15 flex items-center justify-center flex-shrink-0 text-orange-400">
                                        <User className="w-4 h-4" />
                                    </div>
                                    <div>
                                        <div className="flex items-center gap-2">
                                            <span className="text-white text-xs font-bold">{activeTicket.userId?.name}</span>
                                            <span className="text-[10px] text-slate-500">Author ({activeTicket.userId?.role})</span>
                                        </div>
                                        <p className="text-slate-200 text-sm mt-1.5 leading-relaxed bg-slate-900/40 p-3 rounded-xl border border-slate-800/50">{activeTicket.comment}</p>
                                        <span className="text-[10px] text-slate-500 mt-2 block">{new Date(activeTicket.createdAt).toLocaleString('en-IN')}</span>
                                    </div>
                                </div>

                                {/* Replies list */}
                                {activeTicket.comments && activeTicket.comments.map((comment) => {
                                    const isSelf = comment.senderRole === 'superadmin';
                                    return (
                                        <div key={comment._id} className={`flex gap-3 max-w-[90%] ${isSelf ? 'ml-auto flex-row-reverse' : ''}`}>
                                            <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${isSelf ? 'bg-orange-500 text-white' : 'bg-slate-800 text-slate-300'}`}>
                                                {isSelf ? <Shield className="w-4 h-4" /> : <User className="w-4 h-4" />}
                                            </div>
                                            <div className={isSelf ? 'text-right' : ''}>
                                                <div className="flex items-center gap-2 justify-start">
                                                    <span className="text-white text-xs font-bold">{comment.senderName}</span>
                                                    <span className="text-[10px] text-slate-500 capitalize">{comment.senderRole}</span>
                                                </div>
                                                <p className={`text-sm mt-1 p-3 rounded-xl inline-block text-left ${isSelf ? 'bg-orange-600/90 text-white' : 'bg-slate-800 text-slate-200 border border-slate-750'}`}>
                                                    {comment.text}
                                                </p>
                                                <span className="text-[9px] text-slate-500 mt-1 block">{new Date(comment.createdAt).toLocaleString('en-IN', { timeStyle: 'short', dateStyle: 'short' })}</span>
                                            </div>
                                        </div>
                                    );
                                })}
                                <div ref={commentsEndRef} />
                            </div>

                            {/* Reply Input Area */}
                            <div className="p-4 border-t border-slate-800 bg-slate-900/90 backdrop-blur-md">
                                {activeTicket.status === 'resolved' ? (
                                    <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-medium py-3 px-4 rounded-xl text-center flex items-center justify-center gap-2">
                                        <CheckCircle className="w-4 h-4" /> This support ticket is marked as resolved.
                                    </div>
                                ) : (
                                    <form onSubmit={handleSendComment} className="flex gap-2">
                                        <input
                                            type="text"
                                            value={commentText}
                                            onChange={e => setCommentText(e.target.value)}
                                            placeholder="Write admin reply..."
                                            className="flex-1 bg-slate-800 border border-slate-750 text-white rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-orange-500 transition-colors placeholder-slate-500"
                                        />
                                        <button type="submit" disabled={sendLoading || !commentText.trim()}
                                            className="p-2.5 bg-orange-500 hover:bg-orange-600 disabled:bg-slate-800 text-white disabled:text-slate-600 rounded-xl transition-all flex items-center justify-center flex-shrink-0">
                                            {sendLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
                                        </button>
                                    </form>
                                )}
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            {/* Resolution Comment Modal */}
            <AnimatePresence>
                {resolvingTicketId && (
                    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in duration-200" onClick={() => setResolvingTicketId(null)}>
                        <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }} transition={{ duration: 0.15 }}
                            onClick={e => e.stopPropagation()}
                            className="bg-slate-900 border border-slate-850 rounded-3xl p-6 max-w-md w-full shadow-2xl space-y-4">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-400">
                                    <CheckCircle className="w-5 h-5" />
                                </div>
                                <h3 className="text-white font-bold text-lg">Resolve Support Ticket</h3>
                            </div>
                            <p className="text-slate-400 text-xs leading-relaxed">
                                Enter the resolution details or fixed reason below. This will be posted as the closing reply to the ticket and sent to the user.
                            </p>
                            <form onSubmit={handleResolve} className="space-y-4">
                                <textarea
                                    value={resolutionText}
                                    onChange={e => setResolutionText(e.target.value)}
                                    placeholder="e.g. This issue has been fixed. / We updated the layout settings."
                                    required
                                    rows={3}
                                    className="w-full bg-slate-850 border border-slate-800 text-white rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-orange-500 transition-colors placeholder-slate-500 resize-none"
                                />
                                <div className="flex gap-3">
                                    <button type="button" onClick={() => setResolvingTicketId(null)}
                                        className="flex-1 py-2.5 bg-slate-800 hover:bg-slate-750 text-slate-300 rounded-xl text-sm font-semibold border border-slate-700 transition-colors">
                                        Cancel
                                    </button>
                                    <button type="submit" disabled={actionLoading === resolvingTicketId + '-resolve' || !resolutionText.trim()}
                                        className="flex-1 py-2.5 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white rounded-xl text-sm font-semibold transition-colors flex items-center justify-center gap-1.5">
                                        {actionLoading === resolvingTicketId + '-resolve' ? (
                                            <Loader2 className="w-4 h-4 animate-spin" />
                                        ) : (
                                            <CheckCircle className="w-4 h-4" />
                                        )}
                                        Resolve & Close
                                    </button>
                                </div>
                            </form>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
}
