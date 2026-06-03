import { motion, AnimatePresence } from 'framer-motion';
import { Trash2, Edit3, Star, Zap, Droplet, Calendar, IndianRupee, ChevronDown, Receipt, X, Printer, Loader2 } from 'lucide-react';
import { getInvoice } from '../api/transactions';
import { useState } from 'react';
import { useAuth } from '../context/AuthContext';

const FUEL_COLORS = {
    Petrol:            { bg: 'bg-green-700/10',   text: 'text-green-400',   border: 'border-green-700/20',   dot: '#15803d' },
    'Premium Petrol':  { bg: 'bg-red-500/10',     text: 'text-red-400',     border: 'border-red-500/20',     dot: '#ef4444' },
    Premium:           { bg: 'bg-red-500/10',     text: 'text-red-400',     border: 'border-red-500/20',     dot: '#ef4444' },
    Diesel:            { bg: 'bg-blue-800/10',    text: 'text-blue-400',    border: 'border-blue-800/20',    dot: '#1e40af' },
    CNG:               { bg: 'bg-yellow-500/10',  text: 'text-yellow-400',  border: 'border-yellow-500/20',  dot: '#eab308' },
    LPG:               { bg: 'bg-green-400/10',   text: 'text-green-300',   border: 'border-green-400/20',   dot: '#4ade80' },
    rpg:               { bg: 'bg-green-400/10',   text: 'text-green-300',   border: 'border-green-400/20',   dot: '#4ade80' },
    RPG:               { bg: 'bg-green-400/10',   text: 'text-green-300',   border: 'border-green-400/20',   dot: '#4ade80' },
    'EV Charging':     { bg: 'bg-green-500/10',   text: 'text-green-400',   border: 'border-green-500/20',   dot: '#22c55e' },
    Electric:          { bg: 'bg-green-500/10',   text: 'text-green-400',   border: 'border-green-500/20',   dot: '#22c55e' },
    EV:                { bg: 'bg-green-500/10',   text: 'text-green-400',   border: 'border-green-500/20',   dot: '#22c55e' },
    ev:                { bg: 'bg-green-500/10',   text: 'text-green-400',   border: 'border-green-500/20',   dot: '#22c55e' },
    'Referral Bonus':  { bg: 'bg-purple-500/10',  text: 'text-purple-400',  border: 'border-purple-500/20',  dot: '#a855f7' },
};

const TransactionTable = ({ transactions, showUser = false, onEdit, onDelete, themeColor = '#f97316', user }) => {
    const { pump } = useAuth();
    const [selectedInvoice, setSelectedInvoice] = useState(null);
    const [loadingInvoice, setLoadingInvoice] = useState(false);

    const handleViewInvoice = async (transactionId) => {
        setLoadingInvoice(true);
        try {
            const { data } = await getInvoice(transactionId);
            setSelectedInvoice(data);
        } catch (err) {
            console.error('Failed to load invoice:', err);
        } finally {
            setLoadingInvoice(false);
        }
    };

    const handlePrintInvoice = () => {
        if (!selectedInvoice) return;
        const printWindow = window.open('', '_blank');
        printWindow.document.write(`
            <html>
                <head>
                    <title>Invoice #${selectedInvoice.invoiceNumber}</title>
                    <style>
                        body { font-family: 'Courier New', Courier, monospace; padding: 20px; color: #000; background: #fff; line-height: 1.4; font-size: 14px; }
                        .receipt { max-width: 350px; margin: 0 auto; }
                        .center { text-align: center; }
                        .bold { font-weight: bold; }
                        .divider { border-top: 1px dashed #000; margin: 12px 0; }
                        .flex { display: flex; justify-content: space-between; }
                        .header { font-size: 18px; margin-bottom: 4px; text-transform: uppercase; }
                        .mt-20 { margin-top: 25px; }
                    </style>
                </head>
                <body>
                    <div class="receipt">
                        <div class="center bold header">${pump?.name || 'FuelSync Station'}</div>
                        <div class="center">${pump?.address || ''}</div>
                        ${pump?.phone ? `<div class="center">Phone: ${pump.phone}</div>` : ''}
                        <div class="divider"></div>
                        <div class="bold center">RECEIPT / INVOICE</div>
                        <div style="margin-top: 8px;">Invoice: ${selectedInvoice.invoiceNumber}</div>
                        <div>Date: ${new Date(selectedInvoice.date).toLocaleString('en-IN')}</div>
                        <div class="divider"></div>
                        <div>Customer: ${selectedInvoice.customerName}</div>
                        ${selectedInvoice.customerPhone ? `<div>Phone: ${selectedInvoice.customerPhone}</div>` : ''}
                        <div class="divider"></div>
                        <div class="flex"><span class="bold">Item</span><span class="bold">Quantity</span></div>
                        <div class="flex"><span>${selectedInvoice.fuelType}</span><span>${Number(selectedInvoice.liters).toFixed(2)}L</span></div>
                        <div class="flex"><span>Rate / L</span><span>₹${Number(selectedInvoice.pricePerLiter).toFixed(2)}</span></div>
                        <div class="divider"></div>
                        <div class="flex bold" style="font-size: 16px;"><span>Total Amount</span><span>₹${Number(selectedInvoice.amount).toLocaleString('en-IN')}</span></div>
                        <div class="divider"></div>
                        <div class="flex text-green-700"><span>Points Earned</span><span>+${selectedInvoice.pointsEarned}</span></div>
                        ${selectedInvoice.redeemedPoints > 0 ? `<div class="flex text-red-700"><span>Points Redeemed</span><span>-₹${selectedInvoice.redeemedPoints}</span></div>` : ''}
                        <div style="margin-top: 6px;">Payment Mode: ${selectedInvoice.paymentMethod}</div>
                        <div>Operator: ${selectedInvoice.createdBy?.name || 'Cashier'}</div>
                        <div class="divider"></div>
                        <div class="center mt-20 bold">THANK YOU! VISIT AGAIN.</div>
                        <div class="center" style="font-size: 10px; color: #666; margin-top: 15px;">Powered by FuelSync</div>
                    </div>
                    <script>
                        window.onload = function() {
                            window.print();
                            setTimeout(function() { window.close(); }, 500);
                        };
                    </script>
                </body>
            </html>
        `);
        printWindow.document.close();
    };

    if (!transactions || transactions.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center py-16 text-slate-600">
                <Droplet className="w-10 h-10 mb-3" />
                <p className="text-white font-medium">No transactions found</p>
                <p className="text-sm mt-1">Transactions will appear here once recorded</p>
            </div>
        );
    }

    return (
        <div className="overflow-x-auto">
            <table className="w-full">
                <thead>
                    <tr className="border-b border-slate-800">
                        {showUser && (
                            <th className="px-5 py-3.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Customer</th>
                        )}
                        {showUser && (
                            <th className="px-5 py-3.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Recorded By</th>
                        )}
                        <th className="px-5 py-3.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Date</th>
                        <th className="px-5 py-3.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Fuel</th>
                        <th className="px-5 py-3.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Liters</th>
                        <th className="px-5 py-3.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Amount</th>
                        <th className="px-5 py-3.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Points</th>
                        <th className="px-5 py-3.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Redeemed</th>
                        <th className="px-5 py-3.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Receipt</th>
                        {showUser && (
                            <th className="px-5 py-3.5 text-right text-xs font-semibold text-slate-500 uppercase tracking-wider">Actions</th>
                        )}
                    </tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                    <AnimatePresence>
                        {transactions.map((t, idx) => {
                            const fuel = FUEL_COLORS[t.fuelType] || FUEL_COLORS.Petrol;
                            const initials = t.userId?.name?.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() || '?';

                            const isEditable = (() => {
                                if (!user) return false;
                                if (user.role === 'owner') return true;
                                if (user.role === 'staff') {
                                    const creatorId = t.createdBy?._id || t.createdBy;
                                    if (creatorId !== user._id) return false;
                                    
                                    const timeDiff = Date.now() - new Date(t.date).getTime();
                                    if (timeDiff > 15 * 60 * 1000) return false;

                                    if (!user.shiftLoginTime) return false;
                                    if (new Date(t.date) < new Date(user.shiftLoginTime)) return false;
                                    return true;
                                }
                                return false;
                            })();

                            return (
                                <motion.tr key={t._id}
                                    initial={{ opacity: 0, y: 4 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, x: -10 }}
                                    transition={{ delay: idx * 0.02 }}
                                    className="hover:bg-slate-800/40 transition-colors">

                                    {/* Customer */}
                                    {showUser && (
                                        <td className="px-5 py-4 whitespace-nowrap">
                                            <div className="flex items-center gap-3">
                                                <div className="w-8 h-8 rounded-xl flex items-center justify-center text-white text-xs font-bold flex-shrink-0"
                                                    style={{ backgroundColor: themeColor + '30', color: themeColor }}>
                                                    {initials}
                                                </div>
                                                <div>
                                                    <p className="text-white text-sm font-medium">{t.userId?.name || 'Unknown'}</p>
                                                    <p className="text-slate-500 text-xs">{t.userId?.email || ''}</p>
                                                </div>
                                            </div>
                                        </td>
                                    )}

                                    {/* Recorded By */}
                                    {showUser && (
                                        <td className="px-5 py-4 whitespace-nowrap">
                                            {t.createdBy ? (
                                                <div>
                                                    <p className="text-white text-sm font-medium">{t.createdBy.name}</p>
                                                    <p className="text-slate-500 text-xs capitalize">{t.createdBy.role}</p>
                                                </div>
                                            ) : (
                                                <span className="text-slate-500 text-xs">—</span>
                                            )}
                                        </td>
                                    )}

                                    {/* Date */}
                                    <td className="px-5 py-4 whitespace-nowrap">
                                        <p className="text-slate-300 text-sm">
                                            {t.date ? new Date(t.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '—'}
                                        </p>
                                        <p className="text-slate-600 text-xs mt-0.5">
                                            {t.date ? new Date(t.date).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }) : ''}
                                        </p>
                                    </td>

                                    {/* Fuel type */}
                                    <td className="px-5 py-4 whitespace-nowrap">
                                        <span className={`inline-flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-lg font-semibold border ${fuel.bg} ${fuel.text} ${fuel.border}`}>
                                            <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: fuel.dot }} />
                                            {t.fuelType}
                                        </span>
                                        {t.isDoublePoints && (
                                            <span className="ml-1.5 text-[10px] px-1.5 py-0.5 bg-purple-500/10 text-purple-400 border border-purple-500/20 rounded-md font-bold">
                                                2x
                                            </span>
                                        )}
                                    </td>

                                    {/* Liters */}
                                    <td className="px-5 py-4 whitespace-nowrap">
                                        {t.fuelType === 'Referral Bonus' ? (
                                            <span className="text-slate-500 text-sm font-medium">—</span>
                                        ) : (
                                            <>
                                                <span className="text-slate-300 text-sm font-medium">{Number(t.liters).toFixed(1)}</span>
                                                <span className="text-slate-600 text-xs ml-1">L</span>
                                            </>
                                        )}
                                    </td>

                                    {/* Amount */}
                                    <td className="px-5 py-4 whitespace-nowrap">
                                        {t.fuelType === 'Referral Bonus' ? (
                                            <span className="text-slate-500 text-sm font-medium">—</span>
                                        ) : (
                                            <>
                                                <span className="text-white font-bold text-sm">₹{Number(t.amount).toLocaleString('en-IN')}</span>
                                                {t.redeemedPoints > 0 && (
                                                    <p className="text-slate-500 text-xs mt-0.5 line-through">
                                                        ₹{(Number(t.amount) + Number(t.redeemedPoints)).toLocaleString('en-IN')}
                                                    </p>
                                                )}
                                            </>
                                        )}
                                    </td>

                                    {/* Points earned */}
                                    <td className="px-5 py-4 whitespace-nowrap">
                                        <div className="flex items-center gap-1">
                                            <Star className="w-3.5 h-3.5 text-yellow-400" />
                                            <span className="text-emerald-400 font-bold text-sm">+{t.pointsEarned}</span>
                                        </div>
                                    </td>

                                    {/* Redeemed */}
                                    <td className="px-5 py-4 whitespace-nowrap">
                                        {t.redeemedPoints > 0 ? (
                                            <span className="text-orange-400 text-sm font-medium">-₹{t.redeemedPoints}</span>
                                        ) : (
                                            <span className="text-slate-700 text-sm">—</span>
                                        )}
                                    </td>

                                    {/* Receipt */}
                                    <td className="px-5 py-4 whitespace-nowrap">
                                        <button onClick={() => handleViewInvoice(t._id)}
                                            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white rounded-xl transition-all border border-slate-700">
                                            <Receipt className="w-3.5 h-3.5" /> Invoice
                                        </button>
                                    </td>

                                    {/* Actions */}
                                    {showUser && (
                                        <td className="px-5 py-4 whitespace-nowrap text-right">
                                            <div className="flex items-center justify-end gap-2">
                                                {isEditable && (
                                                    <button onClick={() => onEdit(t)}
                                                        className="flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-400 hover:text-white hover:bg-slate-700 rounded-lg transition-all">
                                                        <Edit3 className="w-3.5 h-3.5" /> Edit
                                                    </button>
                                                )}
                                                {user?.role === 'owner' && (
                                                    <button onClick={() => onDelete(t._id)}
                                                        className="p-1.5 text-slate-600 hover:text-red-400 hover:bg-red-400/10 rounded-lg transition-all">
                                                        <Trash2 className="w-3.5 h-3.5" />
                                                    </button>
                                                )}
                                            </div>
                                        </td>
                                    )}
                                </motion.tr>
                            );
                        })}
                    </AnimatePresence>
                </tbody>
            </table>

            {/* Loading Modal overlay */}
            {loadingInvoice && (
                <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center">
                    <Loader2 className="w-10 h-10 animate-spin text-orange-500" style={{ color: themeColor }} />
                </div>
            )}

            {/* Receipt Modal */}
            <AnimatePresence>
                {selectedInvoice && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                        className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4"
                        onClick={() => setSelectedInvoice(null)}>
                        <motion.div initial={{ scale: 0.95, y: 15 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.95 }}
                            onClick={e => e.stopPropagation()}
                            className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-sm overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
                            
                            {/* Modal Header */}
                            <div className="px-6 py-4 border-b border-slate-850 flex items-center justify-between flex-shrink-0">
                                <h3 className="text-white font-bold text-sm flex items-center gap-2">
                                    <Receipt className="w-4 h-4 text-orange-400" /> Invoice / Receipt
                                </h3>
                                <button onClick={() => setSelectedInvoice(null)} className="p-1 text-slate-500 hover:text-white hover:bg-slate-800 rounded-lg transition-colors">
                                    <X className="w-4 h-4" />
                                </button>
                            </div>

                            {/* Receipt Body (Scrollable) */}
                            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4 font-mono text-xs">
                                <div className="text-center space-y-1">
                                    <p className="text-white font-bold text-base uppercase leading-tight tracking-wide">{pump?.name || 'FuelSync Station'}</p>
                                    <p className="text-slate-400">{pump?.address || ''}</p>
                                    {pump?.phone && <p className="text-slate-400">Phone: {pump.phone}</p>}
                                </div>

                                <div className="border-t border-dashed border-slate-800 my-3" />

                                <div className="space-y-1.5 text-slate-300">
                                    <p className="flex justify-between">
                                        <span className="text-slate-500">Invoice:</span>
                                        <span className="text-white font-semibold font-sans">{selectedInvoice.invoiceNumber}</span>
                                    </p>
                                    <p className="flex justify-between">
                                        <span className="text-slate-500">Date:</span>
                                        <span>{new Date(selectedInvoice.date).toLocaleString('en-IN')}</span>
                                    </p>
                                    <p className="flex justify-between">
                                        <span className="text-slate-500">Customer:</span>
                                        <span className="text-white">{selectedInvoice.customerName}</span>
                                    </p>
                                    {selectedInvoice.customerPhone && (
                                        <p className="flex justify-between">
                                            <span className="text-slate-500">Phone:</span>
                                            <span>{selectedInvoice.customerPhone}</span>
                                        </p>
                                    )}
                                </div>

                                <div className="border-t border-dashed border-slate-800 my-3" />

                                <div className="space-y-2">
                                    <div className="flex justify-between text-slate-400 font-bold uppercase tracking-wider text-[10px]">
                                        <span>Item Description</span>
                                        <span>Quantity</span>
                                    </div>
                                    <div className="flex justify-between text-white font-medium">
                                        <span>{selectedInvoice.fuelType}</span>
                                        <span>{Number(selectedInvoice.liters).toFixed(2)}L</span>
                                    </div>
                                    <div className="flex justify-between text-slate-450 font-sans">
                                        <span>Rate per Liter:</span>
                                        <span>₹{Number(selectedInvoice.pricePerLiter).toFixed(2)}</span>
                                    </div>
                                </div>

                                <div className="border-t border-dashed border-slate-800 my-3" />

                                <div className="flex justify-between text-white text-sm font-bold">
                                    <span>Total Amount Paid</span>
                                    <span className="font-sans">₹{Number(selectedInvoice.amount).toLocaleString('en-IN')}</span>
                                </div>

                                <div className="border-t border-dashed border-slate-800 my-3" />

                                <div className="space-y-1.5 text-slate-300">
                                    <p className="flex justify-between">
                                        <span className="text-slate-500">Points Earned:</span>
                                        <span className="text-emerald-400 font-bold">+{selectedInvoice.pointsEarned}</span>
                                    </p>
                                    {selectedInvoice.redeemedPoints > 0 && (
                                        <p className="flex justify-between">
                                            <span className="text-slate-500">Points Redeemed:</span>
                                            <span className="text-orange-400 font-bold">-₹{selectedInvoice.redeemedPoints}</span>
                                        </p>
                                    )}
                                    <p className="flex justify-between">
                                        <span className="text-slate-500">Payment Method:</span>
                                        <span className="text-white">{selectedInvoice.paymentMethod}</span>
                                    </p>
                                    <p className="flex justify-between">
                                        <span className="text-slate-500">Operator:</span>
                                        <span className="text-white font-sans">{selectedInvoice.createdBy?.name || 'Cashier'}</span>
                                    </p>
                                </div>

                                <div className="border-t border-dashed border-slate-800 my-3" />

                                <div className="text-center font-bold text-slate-400 uppercase tracking-widest text-[10px] mt-4">
                                    Thank You! Visit Again
                                </div>
                            </div>

                            {/* Print Button Footer */}
                            <div className="px-6 py-4 bg-slate-950 border-t border-slate-850 flex gap-3 flex-shrink-0">
                                <button onClick={() => setSelectedInvoice(null)}
                                    className="flex-1 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 rounded-xl text-sm font-medium transition-colors">
                                    Close
                                </button>
                                <button onClick={handlePrintInvoice}
                                    className="flex-1 py-2 text-white font-semibold rounded-xl text-sm transition-all hover:opacity-90 flex items-center justify-center gap-1.5"
                                    style={{ backgroundColor: themeColor }}>
                                    <Printer className="w-4 h-4" /> Print Invoice
                                </button>
                            </div>

                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default TransactionTable;
