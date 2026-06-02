import { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { getMyTickets, getTicketById, addTicketComment } from '../api/transactions';
import { LifeBuoy, AlertTriangle, CheckCircle, Clock, MessageSquare, Loader2, Send, X, ArrowLeft, Shield, User } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function SupportTickets() {
    const { user, pump } = useAuth();
    const themeColor = pump?.themeColor || '#15803d';

    const [tickets, setTickets] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeTicket, setActiveTicket] = useState(null);
    const [commentText, setCommentText] = useState('');
    const [sendLoading, setSendLoading] = useState(false);
    const [listLoading, setListLoading] = useState(false);
    const commentsEndRef = useRef(null);

    const fetchTickets = async (silent = false) => {
        if (!silent) setLoading(true);
        try {
            const { data } = await getMyTickets();
            setTickets(data || []);
        } catch (e) {
            console.error('Failed to load support tickets:', e);
        } finally {
            if (!silent) setLoading(false);
        }
    };

    useEffect(() => {
        fetchTickets();
    }, []);

    // Scroll to bottom of comments
    useEffect(() => {
        if (activeTicket) {
            commentsEndRef.current?.scrollIntoView({ behavior: 'smooth' });
        }
    }, [activeTicket]);

    const handleSelectTicket = async (id) => {
        setListLoading(true);
        try {
            const { data } = await getTicketById(id);
            setActiveTicket(data);
        } catch (e) {
            console.error('Failed to get ticket details:', e);
        } finally {
            setListLoading(false);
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
            // Silent refresh of the ticket list
            fetchTickets(true);
        } catch (err) {
            console.error('Failed to send comment:', err);
        } finally {
            setSendLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-slate-950 text-white p-4 sm:p-6">
            <div className="mb-6">
                <h1 className="text-2xl font-bold text-white flex items-center gap-2.5">
                    <LifeBuoy className="w-6 h-6" style={{ color: themeColor }} /> Support Tickets
                </h1>
                <p className="text-slate-400 text-sm mt-1">Track and communicate on reported bugs and platform support requests</p>
            </div>

            {loading ? (
                <div className="flex justify-center items-center h-64">
                    <Loader2 className="w-8 h-8 animate-spin" style={{ color: themeColor }} />
                </div>
            ) : (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
                    
                    {/* Left Column: Tickets List */}
                    <div className={`lg:col-span-1 space-y-3 bg-slate-900/60 border border-slate-800 rounded-3xl p-4 max-h-[80vh] overflow-y-auto ${activeTicket ? 'hidden lg:block' : 'block'}`}>
                        <h2 className="text-slate-400 text-xs uppercase font-bold tracking-wider mb-4 px-1">My Raised Tickets ({tickets.length})</h2>
                        
                        {tickets.length === 0 ? (
                            <div className="text-center py-10 px-4 text-slate-500">
                                <AlertTriangle className="w-10 h-10 mx-auto mb-3 text-slate-700" />
                                <p className="font-semibold text-sm">No tickets raised</p>
                                <p className="text-xs mt-1 text-slate-600">Bugs reported from the bottom-left feedback widget will appear here.</p>
                            </div>
                        ) : (
                            tickets.map(ticket => {
                                const isSelected = activeTicket?._id === ticket._id;
                                const isResolved = ticket.status === 'resolved' || ticket.isRead;
                                return (
                                    <div key={ticket._id} onClick={() => handleSelectTicket(ticket._id)}
                                        className={`p-4 rounded-2xl border cursor-pointer transition-all duration-205 flex flex-col gap-2.5 ${
                                            isSelected 
                                                ? 'bg-slate-800 border-slate-700 shadow-md' 
                                                : 'bg-slate-900/40 border-slate-800 hover:border-slate-750'
                                        }`}>
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center gap-2">
                                                <span className="text-xs px-2 py-0.5 rounded-md bg-slate-800 border border-slate-700 text-slate-400 font-semibold uppercase">
                                                    {ticket.category}
                                                </span>
                                                {ticket.ticketNumber && (
                                                    <span className="text-[10px] font-mono text-slate-500">
                                                        #{ticket.ticketNumber}
                                                    </span>
                                                )}
                                            </div>
                                            <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wider ${
                                                isResolved 
                                                    ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' 
                                                    : 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20'
                                            }`}>
                                                {isResolved ? 'resolved' : 'open'}
                                            </span>
                                        </div>
                                        <p className="text-slate-200 text-xs leading-relaxed truncate font-medium">{ticket.comment}</p>
                                        <div className="flex justify-between items-center text-[10px] text-slate-500">
                                            <span>{new Date(ticket.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</span>
                                            {ticket.comments?.length > 0 && (
                                                <span className="flex items-center gap-1 font-semibold text-slate-400">
                                                    <MessageSquare className="w-3 h-3" /> {ticket.comments.length} replies
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                );
                            })
                        )}
                    </div>

                    {/* Right Column: Ticket Discussion Details */}
                    <div className={`lg:col-span-2 ${activeTicket ? 'block' : 'hidden lg:block'}`}>
                        {listLoading ? (
                            <div className="bg-slate-900/60 border border-slate-800 rounded-3xl p-10 text-center h-96 flex items-center justify-center">
                                <Loader2 className="w-8 h-8 animate-spin" style={{ color: themeColor }} />
                            </div>
                        ) : activeTicket ? (
                            <div className="bg-slate-900 border border-slate-800 rounded-3xl flex flex-col h-[70vh] shadow-xl overflow-hidden">
                                
                                {/* Ticket Details Header */}
                                <div className="p-5 border-b border-slate-800 flex justify-between items-center bg-slate-900/95">
                                    <div>
                                        <div className="flex items-center gap-2">
                                            <span className="text-white font-bold text-sm">Ticket Details</span>
                                            {activeTicket.ticketNumber && (
                                                <span className="text-xs font-mono text-slate-400">
                                                    #{activeTicket.ticketNumber}
                                                </span>
                                            )}
                                            <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wider ${
                                                activeTicket.status === 'resolved' 
                                                    ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' 
                                                    : 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20'
                                            }`}>
                                                {activeTicket.status || 'open'}
                                            </span>
                                        </div>
                                        <p className="text-slate-400 text-xs mt-0.5">Category: {activeTicket.category}</p>
                                    </div>
                                    <button onClick={() => setActiveTicket(null)} className="p-2 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white transition-colors">
                                        <X className="w-4 h-4" />
                                    </button>
                                </div>

                                {/* Comments Messages list */}
                                <div className="flex-1 overflow-y-auto p-5 space-y-4">
                                    {/* The Initial Ticket Bug Description */}
                                    <div className="bg-slate-800/30 border border-slate-800 rounded-2xl p-4 flex gap-3">
                                        <div className="w-8 h-8 rounded-lg bg-orange-500/15 flex items-center justify-center flex-shrink-0 text-orange-400">
                                            <User className="w-4 h-4" />
                                        </div>
                                        <div>
                                            <div className="flex items-center gap-2">
                                                <span className="text-white text-xs font-bold">{activeTicket.userId?.name || 'You'}</span>
                                                <span className="text-[9px] text-slate-500">Raised Bug / issue</span>
                                            </div>
                                            <p className="text-slate-200 text-sm mt-1.5 leading-relaxed bg-slate-900/30 p-3 rounded-xl border border-slate-800/40">
                                                {activeTicket.comment}
                                            </p>
                                            <span className="text-[9px] text-slate-500 mt-2 block">{new Date(activeTicket.createdAt).toLocaleString('en-IN')}</span>
                                        </div>
                                    </div>

                                    {/* Dynamic replies list */}
                                    {activeTicket.comments && activeTicket.comments.map((comment) => {
                                        const isSelf = comment.senderId === user?._id || comment.senderRole !== 'superadmin';
                                        return (
                                            <div key={comment._id} className={`w-full flex ${isSelf ? 'justify-end' : 'justify-start'}`}>
                                                <div className="flex gap-3 max-w-[85%]">
                                                    {!isSelf && (
                                                        <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 bg-orange-500/15 text-orange-400">
                                                            <Shield className="w-4 h-4" />
                                                        </div>
                                                    )}
                                                    <div className={isSelf ? 'text-right' : ''}>
                                                        <div className={`flex items-center gap-2 ${isSelf ? 'justify-end' : 'justify-start'}`}>
                                                            <span className="text-white text-xs font-bold">{isSelf ? 'You' : 'FuelSync Support'}</span>
                                                            <span className="text-[9px] text-slate-500 capitalize">{isSelf ? comment.senderRole : 'Admin'}</span>
                                                        </div>
                                                        <p className={`text-sm mt-1 p-3 rounded-xl inline-block text-left ${isSelf ? 'bg-slate-800 text-white' : 'bg-orange-500/10 text-orange-200 border border-orange-500/20'}`}>
                                                            {comment.text}
                                                        </p>
                                                        <span className="text-[9px] text-slate-500 mt-1 block">{new Date(comment.createdAt).toLocaleString('en-IN', { timeStyle: 'short', dateStyle: 'short' })}</span>
                                                    </div>
                                                </div>
                                            </div>
                                        );
                                    })}
                                    <div ref={commentsEndRef} />
                                </div>

                                {/* Comment input form */}
                                <div className="p-4 border-t border-slate-800 bg-slate-900/90">
                                    {activeTicket.status === 'resolved' ? (
                                        <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-medium py-3 px-4 rounded-xl text-center flex items-center justify-center gap-2">
                                            <CheckCircle className="w-4 h-4" /> This support ticket is resolved. If the bug persists, please report a new bug.
                                        </div>
                                    ) : (
                                        <form onSubmit={handleSendComment} className="flex gap-2">
                                            <input
                                                type="text"
                                                value={commentText}
                                                onChange={e => setCommentText(e.target.value)}
                                                placeholder="Ask support / reply to comments..."
                                                className="flex-1 bg-slate-800 border border-slate-700 text-white rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-orange-500 transition-colors placeholder-slate-500"
                                            />
                                            <button type="submit" disabled={sendLoading || !commentText.trim()}
                                                className="p-2.5 text-white disabled:text-slate-600 rounded-xl transition-all flex items-center justify-center flex-shrink-0 disabled:bg-slate-800"
                                                style={{ backgroundColor: commentText.trim() ? themeColor : undefined }}>
                                                {sendLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
                                            </button>
                                        </form>
                                    )}
                                </div>

                            </div>
                        ) : (
                            <div className="bg-slate-900/40 border border-slate-800 rounded-3xl p-12 text-center h-80 flex flex-col items-center justify-center text-slate-600">
                                <MessageSquare className="w-12 h-12 mb-3 text-slate-850" />
                                <p className="text-white font-semibold">No Ticket Selected</p>
                                <p className="text-sm mt-1 max-w-xs mx-auto">Select a ticket from the left sidebar panel to open its discussion thread.</p>
                            </div>
                        )}
                    </div>

                </div>
            )}
        </div>
    );
}
