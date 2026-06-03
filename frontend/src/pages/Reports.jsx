import { useState, useEffect, useMemo } from 'react';
import { useAuth } from '../context/AuthContext';
import {
    getAllTransactions, getShifts, getCustomers, getAuditLogs
} from '../api/transactions';
import {
    Calendar, Download, Printer, Loader2, Search, Filter,
    Users, Activity, FileText, TrendingUp, X, ClipboardList,
    AlertCircle, CheckCircle, Smartphone, Mail, ShieldAlert
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

// Helper to format date
const formatDate = (dateStr) => {
    return new Date(dateStr).toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
};

const Reports = () => {
    const { pump } = useAuth();
    const themeColor = pump?.themeColor || '#15803d';

    const [activeTab, setActiveTab] = useState('transactions'); // 'transactions' | 'shifts' | 'customers' | 'audit'

    // Filters
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');
    const [operatorFilter, setOperatorFilter] = useState('all');
    const [fuelTypeFilter, setFuelTypeFilter] = useState('all');
    const [customerTierFilter, setCustomerTierFilter] = useState('all');
    const [searchText, setSearchText] = useState('');

    // Data lists
    const [transactions, setTransactions] = useState([]);
    const [shifts, setShifts] = useState([]);
    const [customers, setCustomers] = useState([]);
    const [auditLogs, setAuditLogs] = useState([]);
    const [loading, setLoading] = useState(false);

    // Fetch lists depending on active tab
    const fetchData = async () => {
        setLoading(true);
        try {
            if (activeTab === 'transactions') {
                const { data } = await getAllTransactions({ limit: 1000 });
                setTransactions(data.transactions || data);
            } else if (activeTab === 'shifts') {
                const { data } = await getShifts();
                setShifts(data);
            } else if (activeTab === 'customers') {
                const { data } = await getCustomers({ limit: 1000 });
                setCustomers(data.customers || data);
            } else if (activeTab === 'audit') {
                const { data } = await getAuditLogs({
                    startDate: startDate ? new Date(startDate).toISOString() : undefined,
                    endDate: endDate ? new Date(endDate).toISOString() : undefined,
                    search: searchText || undefined
                });
                setAuditLogs(data);
            }
        } catch (err) {
            console.error('Failed to fetch report data:', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, [activeTab, startDate, endDate, searchText]);

    // Operators list for filter dropdown
    const operators = useMemo(() => {
        const list = new Set();
        if (activeTab === 'transactions') {
            transactions.forEach(t => {
                if (t.createdBy && t.createdBy.name) list.add(t.createdBy.name);
            });
        } else if (activeTab === 'shifts') {
            shifts.forEach(s => {
                if (s.userId && s.userId.name) list.add(s.userId.name);
            });
        }
        return Array.from(list);
    }, [transactions, shifts, activeTab]);

    // Fuel types list for filter dropdown
    const fuelTypes = useMemo(() => {
        const list = new Set();
        transactions.forEach(t => {
            if (t.fuelType) list.add(t.fuelType);
        });
        return Array.from(list);
    }, [transactions]);

    // Filtered lists
    const filteredTransactions = useMemo(() => {
        return transactions.filter(t => {
            const dateMatch = (!startDate || new Date(t.date) >= new Date(startDate)) &&
                              (!endDate || new Date(t.date) <= new Date(endDate + 'T23:59:59'));
            const opMatch = operatorFilter === 'all' || (t.createdBy && t.createdBy.name === operatorFilter);
            const fuelMatch = fuelTypeFilter === 'all' || t.fuelType === fuelTypeFilter;
            return dateMatch && opMatch && fuelMatch;
        });
    }, [transactions, startDate, endDate, operatorFilter, fuelTypeFilter]);

    const filteredShifts = useMemo(() => {
        return shifts.filter(s => {
            const dateMatch = (!startDate || new Date(s.loginTime) >= new Date(startDate)) &&
                              (!endDate || new Date(s.loginTime) <= new Date(endDate + 'T23:59:59'));
            const opMatch = operatorFilter === 'all' || (s.userId && s.userId.name === operatorFilter);
            return dateMatch && opMatch;
        });
    }, [shifts, startDate, endDate, operatorFilter]);

    const filteredCustomers = useMemo(() => {
        return customers.filter(c => {
            const tier = c.points >= 2000 ? 'Platinum' : c.points >= 1000 ? 'Gold' : c.points >= 500 ? 'Silver' : 'Bronze';
            const tierMatch = customerTierFilter === 'all' || tier === customerTierFilter;
            const searchMatch = !searchText || 
                                c.name.toLowerCase().includes(searchText.toLowerCase()) || 
                                c.email.toLowerCase().includes(searchText.toLowerCase()) || 
                                (c.phone && c.phone.includes(searchText));
            return tierMatch && searchMatch;
        });
    }, [customers, customerTierFilter, searchText]);

    // Calculations for summary stats
    const transactionStats = useMemo(() => {
        let totalRevenue = 0;
        let totalLiters = 0;
        filteredTransactions.forEach(t => {
            totalRevenue += t.amount || 0;
            totalLiters += t.liters || 0;
        });
        return {
            count: filteredTransactions.length,
            revenue: totalRevenue,
            liters: totalLiters,
            average: filteredTransactions.length ? Math.round(totalRevenue / filteredTransactions.length) : 0
        };
    }, [filteredTransactions]);

    const shiftStats = useMemo(() => {
        let totalRevenue = 0;
        let totalTxns = 0;
        let totalRewards = 0;
        filteredShifts.forEach(s => {
            totalRevenue += s.revenueGenerated || 0;
            totalTxns += s.transactionsCount || 0;
            totalRewards += s.rewardsProcessed || 0;
        });
        return {
            count: filteredShifts.length,
            revenue: totalRevenue,
            transactions: totalTxns,
            rewards: totalRewards
        };
    }, [filteredShifts]);

    const customerStats = useMemo(() => {
        let totalPoints = 0;
        let platinum = 0, gold = 0, silver = 0, bronze = 0;

        filteredCustomers.forEach(c => {
            totalPoints += c.points || 0;
            if (c.points >= 2000) platinum++;
            else if (c.points >= 1000) gold++;
            else if (c.points >= 500) silver++;
            else bronze++;
        });

        return {
            count: filteredCustomers.length,
            totalPoints,
            avgPoints: filteredCustomers.length ? Math.round(totalPoints / filteredCustomers.length) : 0,
            tiers: { platinum, gold, silver, bronze }
        };
    }, [filteredCustomers]);

    // Export to CSV helper
    const handleExportCSV = () => {
        let csvContent = "data:text/csv;charset=utf-8,";
        let filename = "";

        if (activeTab === 'transactions') {
            filename = `Fuelsync_Transactions_Report_${new Date().toISOString().slice(0, 10)}.csv`;
            csvContent += "Date,Invoice Number,Customer Name,Customer Email,Fuel Type,Liters,Amount (Paid),Points Earned,Points Redeemed,Operator\n";
            filteredTransactions.forEach(t => {
                const date = new Date(t.date).toLocaleDateString('en-IN');
                const invoiceNum = t._id; // fallback id
                const custName = t.userId?.name || 'Walk-in';
                const custEmail = t.userId?.email || 'N/A';
                const row = `"${date}","${invoiceNum}","${custName}","${custEmail}","${t.fuelType}",${t.liters},${t.amount},${t.pointsEarned},${t.redeemedPoints},"${t.createdBy?.name || 'System'}"`;
                csvContent += row + "\n";
            });
        } else if (activeTab === 'shifts') {
            filename = `Fuelsync_Shifts_Report_${new Date().toISOString().slice(0, 10)}.csv`;
            csvContent += "Operator Name,Login Time,Logout Time,Status,Transactions,Revenue,Rewards Processed\n";
            filteredShifts.forEach(s => {
                const name = s.userId?.name || 'Unknown Operator';
                const login = new Date(s.loginTime).toLocaleDateString('en-IN') + ' ' + new Date(s.loginTime).toLocaleTimeString('en-IN');
                const logout = s.logoutTime ? new Date(s.logoutTime).toLocaleDateString('en-IN') + ' ' + new Date(s.logoutTime).toLocaleTimeString('en-IN') : 'N/A';
                const status = s.isActive ? 'Active Now' : 'Closed';
                const row = `"${name}","${login}","${logout}","${status}",${s.transactionsCount},${s.revenueGenerated},${s.rewardsProcessed}`;
                csvContent += row + "\n";
            });
        } else if (activeTab === 'customers') {
            filename = `Fuelsync_Customers_Report_${new Date().toISOString().slice(0, 10)}.csv`;
            csvContent += "Customer Name,Email,Phone,Loyalty Points,Tier,Referral Code,Referred By\n";
            filteredCustomers.forEach(c => {
                const tier = c.points >= 2000 ? 'Platinum' : c.points >= 1000 ? 'Gold' : c.points >= 500 ? 'Silver' : 'Bronze';
                const refBy = c.referredBy?.name ? `${c.referredBy.name} (${c.referredBy.email})` : 'Self';
                const row = `"${c.name}","${c.email}","${c.phone || ''}",${c.points},"${tier}","${c.referralCode || ''}","${refBy}"`;
                csvContent += row + "\n";
            });
        } else if (activeTab === 'audit') {
            filename = `Fuelsync_Audit_Logs_${new Date().toISOString().slice(0, 10)}.csv`;
            csvContent += "Timestamp,User,Role,Action,Details,IP Address\n";
            auditLogs.forEach(l => {
                const time = new Date(l.createdAt).toLocaleDateString('en-IN') + ' ' + new Date(l.createdAt).toLocaleTimeString('en-IN');
                const name = l.userId?.name || 'System';
                const role = l.userId?.role || 'N/A';
                const row = `"${time}","${name}","${role}","${l.action}","${l.details}","${l.ipAddress || ''}"`;
                csvContent += row + "\n";
            });
        }

        const encodedUri = encodeURI(csvContent);
        const link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", filename);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    // Print report handler
    const handlePrint = () => {
        window.print();
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 no-print">
                <div>
                    <h1 className="text-2xl font-bold text-white flex items-center gap-2">
                        <ClipboardList className="w-6 h-6 text-orange-400" /> Reports & Audit Trails
                    </h1>
                    <p className="text-slate-400 text-sm mt-1">Generate reports, export CSV data, and monitor system activity logs</p>
                </div>
                <div className="flex gap-2">
                    <button onClick={handlePrint}
                        className="flex items-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-sm border border-slate-700 transition-colors">
                        <Printer className="w-4 h-4" /> Print Report
                    </button>
                    <button onClick={handleExportCSV}
                        className="flex items-center gap-2 px-4 py-2 text-white rounded-xl text-sm font-semibold transition-all hover:opacity-90"
                        style={{ backgroundColor: themeColor }}>
                        <Download className="w-4 h-4" /> Export CSV
                    </button>
                </div>
            </div>

            {/* Print Header (Only shown during printing) */}
            <div className="hidden print:block border-b border-slate-300 pb-4 mb-6">
                <h1 className="text-2xl font-extrabold text-slate-900">{pump?.name || 'FuelSync Station'}</h1>
                <p className="text-slate-500 text-sm">{pump?.address || 'Station Address'}</p>
                <h2 className="text-lg font-bold text-slate-800 mt-4 capitalize">{activeTab} Business Report</h2>
                <p className="text-xs text-slate-400">Generated on: {new Date().toLocaleDateString('en-IN')} | Scope: {startDate || 'All Time'} to {endDate || 'Present'}</p>
            </div>

            {/* Tabs (Hidden in Print) */}
            <div className="flex flex-wrap gap-1.5 bg-slate-950 p-1 rounded-2xl w-full sm:w-fit border border-slate-800 no-print">
                {[
                    { id: 'transactions', label: 'Transactions', icon: FileText },
                    { id: 'shifts',       label: 'Shifts Tracking', icon: Activity },
                    { id: 'customers',    label: 'Customer Loyalty', icon: Users },
                    { id: 'audit',        label: 'Audit Log Feed', icon: ClipboardList }
                ].map(t => (
                    <button key={t.id} onClick={() => { setActiveTab(t.id); setStartDate(''); setEndDate(''); setSearchText(''); }}
                        className={`flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs sm:text-sm font-medium transition-all flex-1 sm:flex-initial min-w-[120px] sm:min-w-0 ${
                            activeTab === t.id ? 'text-white' : 'text-slate-400 hover:text-white'
                        }`}
                        style={activeTab === t.id ? { backgroundColor: themeColor } : {}}>
                        <t.icon className="w-4 h-4 flex-shrink-0" /> {t.label}
                    </button>
                ))}
            </div>

            {/* Filters panel (Hidden in Print) */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-4 no-print">
                <div className="flex flex-wrap gap-4 items-center justify-between">
                    <div className="flex items-center gap-2">
                        <Filter className="w-4 h-4 text-slate-400" />
                        <span className="text-white font-medium text-sm">Filters</span>
                    </div>
                    {/* Clear Filters */}
                    {(startDate || endDate || operatorFilter !== 'all' || fuelTypeFilter !== 'all' || customerTierFilter !== 'all' || searchText) && (
                        <button onClick={() => {
                            setStartDate(''); setEndDate(''); setOperatorFilter('all');
                            setFuelTypeFilter('all'); setCustomerTierFilter('all'); setSearchText('');
                        }}
                            className="text-xs text-red-400 hover:text-red-300 flex items-center gap-1">
                            <X className="w-3.5 h-3.5" /> Clear Filters
                        </button>
                    )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
                    {/* Date bounds */}
                    <div>
                        <label className="block text-[10px] font-semibold text-slate-500 uppercase tracking-wider mb-1.5">Start Date</label>
                        <div className="relative">
                            <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 pointer-events-none" />
                            <input type="date" value={startDate} onChange={e => setStartDate(e.target.value)}
                                className="w-full bg-slate-800 border border-slate-700 text-white rounded-xl pl-9 pr-3 py-2 text-sm focus:outline-none focus:border-orange-500 transition-colors" />
                        </div>
                    </div>

                    <div>
                        <label className="block text-[10px] font-semibold text-slate-500 uppercase tracking-wider mb-1.5">End Date</label>
                        <div className="relative">
                            <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 pointer-events-none" />
                            <input type="date" value={endDate} onChange={e => setEndDate(e.target.value)}
                                className="w-full bg-slate-800 border border-slate-700 text-white rounded-xl pl-9 pr-3 py-2 text-sm focus:outline-none focus:border-orange-500 transition-colors" />
                        </div>
                    </div>

                    {/* Conditional Filters depending on tab */}
                    {activeTab === 'transactions' && (
                        <>
                            <div>
                                <label className="block text-[10px] font-semibold text-slate-500 uppercase tracking-wider mb-1.5">Fuel Type</label>
                                <select value={fuelTypeFilter} onChange={e => setFuelTypeFilter(e.target.value)}
                                    className="w-full bg-slate-800 border border-slate-700 text-slate-300 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-orange-500">
                                    <option value="all">All Fuel Types</option>
                                    {fuelTypes.map(f => <option key={f} value={f}>{f}</option>)}
                                </select>
                            </div>
                            <div>
                                <label className="block text-[10px] font-semibold text-slate-500 uppercase tracking-wider mb-1.5">Staff Operator</label>
                                <select value={operatorFilter} onChange={e => setOperatorFilter(e.target.value)}
                                    className="w-full bg-slate-800 border border-slate-700 text-slate-300 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-orange-500">
                                    <option value="all">All Operators</option>
                                    {operators.map(op => <option key={op} value={op}>{op}</option>)}
                                </select>
                            </div>
                        </>
                    )}

                    {activeTab === 'shifts' && (
                        <div>
                            <label className="block text-[10px] font-semibold text-slate-500 uppercase tracking-wider mb-1.5">Staff Operator</label>
                            <select value={operatorFilter} onChange={e => setOperatorFilter(e.target.value)}
                                className="w-full bg-slate-800 border border-slate-700 text-slate-300 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-orange-500">
                                <option value="all">All Operators</option>
                                {operators.map(op => <option key={op} value={op}>{op}</option>)}
                            </select>
                        </div>
                    )}

                    {activeTab === 'customers' && (
                        <>
                            <div>
                                <label className="block text-[10px] font-semibold text-slate-500 uppercase tracking-wider mb-1.5">Loyalty Tier</label>
                                <select value={customerTierFilter} onChange={e => setCustomerTierFilter(e.target.value)}
                                    className="w-full bg-slate-800 border border-slate-700 text-slate-300 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-orange-500">
                                    <option value="all">All Tiers</option>
                                    <option value="Bronze">Bronze (&lt;500 pts)</option>
                                    <option value="Silver">Silver (&ge;500 pts)</option>
                                    <option value="Gold">Gold (&ge;1,000 pts)</option>
                                    <option value="Platinum">Platinum (&ge;2,000 pts)</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-[10px] font-semibold text-slate-500 uppercase tracking-wider mb-1.5">Search Details</label>
                                <div className="relative">
                                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                                    <input value={searchText} onChange={e => setSearchText(e.target.value)}
                                        placeholder="Name, email, phone..."
                                        className="w-full bg-slate-800 border border-slate-700 text-white rounded-xl pl-9 pr-3 py-2 text-sm focus:outline-none focus:border-orange-500 transition-colors placeholder-slate-600" />
                                </div>
                            </div>
                        </>
                    )}

                    {activeTab === 'audit' && (
                        <div className="sm:col-span-2">
                            <label className="block text-[10px] font-semibold text-slate-500 uppercase tracking-wider mb-1.5">Search Audit Entries</label>
                            <div className="relative">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                                <input value={searchText} onChange={e => setSearchText(e.target.value)}
                                    placeholder="Search by action, operator name, email, or log message..."
                                    className="w-full bg-slate-800 border border-slate-700 text-white rounded-xl pl-9 pr-3 py-2 text-sm focus:outline-none focus:border-orange-500 transition-colors placeholder-slate-600" />
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* TAB CONTENT */}
            {loading ? (
                <div className="flex flex-col items-center justify-center py-20 gap-3">
                    <Loader2 className="w-10 h-10 animate-spin" style={{ color: themeColor }} />
                    <p className="text-slate-400 text-sm">Compiling report data...</p>
                </div>
            ) : (
                <div className="space-y-6">

                    {/* ── Tab 1: Transactions Report ── */}
                    {activeTab === 'transactions' && (
                        <>
                            {/* Summary Cards */}
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                {[
                                    { label: 'Total Sales', value: `₹${transactionStats.revenue.toLocaleString('en-IN')}`, icon: TrendingUp, color: themeColor },
                                    { label: 'Volume Sold', value: `${transactionStats.liters.toFixed(1)} L`, icon: Activity, color: '#f59e0b' },
                                    { label: 'Txn Count', value: transactionStats.count, icon: FileText, color: '#3b82f6' },
                                    { label: 'Avg Ticket Value', value: `₹${transactionStats.average.toLocaleString('en-IN')}`, icon: Users, color: '#8b5cf6' }
                                ].map(s => (
                                    <div key={s.label} className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-sm">
                                        <div className="flex items-center gap-2 mb-2">
                                            <s.icon className="w-4 h-4" style={{ color: s.color }} />
                                            <p className="text-slate-400 text-xs font-medium">{s.label}</p>
                                        </div>
                                        <p className="text-2xl font-extrabold text-white">{s.value}</p>
                                    </div>
                                ))}
                            </div>

                            {/* Transactions Table */}
                            <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-md">
                                <div className="overflow-x-auto">
                                    <table className="w-full text-left border-collapse">
                                        <thead>
                                            <tr className="border-b border-slate-800 bg-slate-950">
                                                <th className="px-5 py-4 text-xs font-semibold text-slate-400 uppercase">Date</th>
                                                <th className="px-5 py-4 text-xs font-semibold text-slate-400 uppercase">Customer</th>
                                                <th className="px-5 py-4 text-xs font-semibold text-slate-400 uppercase">Fuel Type</th>
                                                <th className="px-5 py-4 text-xs font-semibold text-slate-400 uppercase">Quantity (L)</th>
                                                <th className="px-5 py-4 text-xs font-semibold text-slate-400 uppercase">Total Paid</th>
                                                <th className="px-5 py-4 text-xs font-semibold text-slate-400 uppercase">Points (Earn/Red)</th>
                                                <th className="px-5 py-4 text-xs font-semibold text-slate-400 uppercase">Operator</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-800">
                                            {filteredTransactions.map(t => (
                                                <tr key={t._id} className="hover:bg-slate-800/20 text-slate-300 text-sm">
                                                    <td className="px-5 py-3.5 whitespace-nowrap">{new Date(t.date).toLocaleDateString('en-IN')}</td>
                                                    <td className="px-5 py-3.5 min-w-[150px]">
                                                        <p className="text-white font-medium text-xs">{t.userId?.name || 'Walk-in'}</p>
                                                        <p className="text-slate-500 text-[10px]">{t.userId?.email || 'No email'}</p>
                                                    </td>
                                                    <td className="px-5 py-3.5 whitespace-nowrap">{t.fuelType}</td>
                                                    <td className="px-5 py-3.5 whitespace-nowrap font-mono">{t.liters}L</td>
                                                    <td className="px-5 py-3.5 whitespace-nowrap text-white font-bold">₹{t.amount.toLocaleString('en-IN')}</td>
                                                    <td className="px-5 py-3.5 whitespace-nowrap">
                                                        <span className="text-emerald-400 font-semibold">+{t.pointsEarned}</span>
                                                        {t.redeemedPoints > 0 && <span className="text-red-400 font-semibold ml-2">-{t.redeemedPoints}</span>}
                                                    </td>
                                                    <td className="px-5 py-3.5 whitespace-nowrap text-xs">{t.createdBy?.name || 'System'}</td>
                                                </tr>
                                            ))}
                                            {filteredTransactions.length === 0 && (
                                                <tr>
                                                    <td colSpan="7" className="text-center py-10 text-slate-500">No transactions match filters.</td>
                                                </tr>
                                            )}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </>
                    )}

                    {/* ── Tab 2: Shifts Reports ── */}
                    {activeTab === 'shifts' && (
                        <>
                            {/* Summary Cards */}
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                {[
                                    { label: 'Sessions Tracked', value: shiftStats.count, icon: Activity, color: themeColor },
                                    { label: 'Revenue Handled', value: `₹${shiftStats.revenue.toLocaleString('en-IN')}`, icon: TrendingUp, color: '#f59e0b' },
                                    { label: 'Transactions Processed', value: shiftStats.transactions, icon: FileText, color: '#3b82f6' },
                                    { label: 'Redemptions Verified', value: shiftStats.rewards, icon: Users, color: '#8b5cf6' }
                                ].map(s => (
                                    <div key={s.label} className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-sm">
                                        <div className="flex items-center gap-2 mb-2">
                                            <s.icon className="w-4 h-4" style={{ color: s.color }} />
                                            <p className="text-slate-400 text-xs font-medium">{s.label}</p>
                                        </div>
                                        <p className="text-2xl font-extrabold text-white">{s.value}</p>
                                    </div>
                                ))}
                            </div>

                            {/* Shifts Table */}
                            <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-md">
                                <div className="overflow-x-auto">
                                    <table className="w-full text-left border-collapse">
                                        <thead>
                                            <tr className="border-b border-slate-800 bg-slate-950">
                                                <th className="px-5 py-4 text-xs font-semibold text-slate-400 uppercase">Operator Name</th>
                                                <th className="px-5 py-4 text-xs font-semibold text-slate-400 uppercase">Login Time</th>
                                                <th className="px-5 py-4 text-xs font-semibold text-slate-400 uppercase">Logout Time</th>
                                                <th className="px-5 py-4 text-xs font-semibold text-slate-400 uppercase">Status</th>
                                                <th className="px-5 py-4 text-xs font-semibold text-slate-400 uppercase text-center">Transactions</th>
                                                <th className="px-5 py-4 text-xs font-semibold text-slate-400 uppercase">Shift Revenue</th>
                                                <th className="px-5 py-4 text-xs font-semibold text-slate-400 uppercase text-center">Redemptions</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-800">
                                            {filteredShifts.map(s => (
                                                <tr key={s._id} className="hover:bg-slate-800/20 text-slate-300 text-sm">
                                                    <td className="px-5 py-3.5 font-semibold text-white">{s.userId?.name || 'Unknown Operator'}</td>
                                                    <td className="px-5 py-3.5 whitespace-nowrap text-xs">{formatDate(s.loginTime)}</td>
                                                    <td className="px-5 py-3.5 whitespace-nowrap text-xs">{s.logoutTime ? formatDate(s.logoutTime) : '—'}</td>
                                                    <td className="px-5 py-3.5 whitespace-nowrap">
                                                        {s.isActive ? (
                                                            <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 animate-pulse">Active</span>
                                                        ) : (
                                                            <span className="px-2 py-0.5 rounded text-[10px] font-medium bg-slate-800 text-slate-400">Closed</span>
                                                        )}
                                                    </td>
                                                    <td className="px-5 py-3.5 whitespace-nowrap text-center font-mono">{s.transactionsCount}</td>
                                                    <td className="px-5 py-3.5 whitespace-nowrap text-white font-bold">₹{s.revenueGenerated.toLocaleString('en-IN')}</td>
                                                    <td className="px-5 py-3.5 whitespace-nowrap text-center font-mono">{s.rewardsProcessed}</td>
                                                </tr>
                                            ))}
                                            {filteredShifts.length === 0 && (
                                                <tr>
                                                    <td colSpan="7" className="text-center py-10 text-slate-500">No shifts match filters.</td>
                                                </tr>
                                            )}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </>
                    )}

                    {/* ── Tab 3: Customer Loyalty Reports ── */}
                    {activeTab === 'customers' && (
                        <>
                            {/* Summary Cards */}
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                {[
                                    { label: 'Total Registered', value: customerStats.count, icon: Users, color: themeColor },
                                    { label: 'Total Points Pool', value: customerStats.totalPoints.toLocaleString('en-IN'), icon: Activity, color: '#f59e0b' },
                                    { label: 'Avg Points Balance', value: customerStats.avgPoints, icon: FileText, color: '#3b82f6' },
                                    { label: 'Platinum Accounts', value: customerStats.tiers.platinum, icon: TrendingUp, color: '#8b5cf6' }
                                ].map(s => (
                                    <div key={s.label} className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-sm">
                                        <div className="flex items-center gap-2 mb-2">
                                            <s.icon className="w-4 h-4" style={{ color: s.color }} />
                                            <p className="text-slate-400 text-xs font-medium">{s.label}</p>
                                        </div>
                                        <p className="text-2xl font-extrabold text-white">{s.value}</p>
                                    </div>
                                ))}
                            </div>

                            {/* Customers Table */}
                            <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-md">
                                <div className="overflow-x-auto">
                                    <table className="w-full text-left border-collapse">
                                        <thead>
                                            <tr className="border-b border-slate-800 bg-slate-950">
                                                <th className="px-5 py-4 text-xs font-semibold text-slate-400 uppercase">Customer</th>
                                                <th className="px-5 py-4 text-xs font-semibold text-slate-400 uppercase">Loyalty Points</th>
                                                <th className="px-5 py-4 text-xs font-semibold text-slate-400 uppercase">Tier Status</th>
                                                <th className="px-5 py-4 text-xs font-semibold text-slate-400 uppercase">Referral Code</th>
                                                <th className="px-5 py-4 text-xs font-semibold text-slate-400 uppercase">Referred By</th>
                                                <th className="px-5 py-4 text-xs font-semibold text-slate-400 uppercase">Joined Date</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-800">
                                            {filteredCustomers.map(c => {
                                                const points = c.points || 0;
                                                const tier = points >= 2000 ? 'Platinum' : points >= 1000 ? 'Gold' : points >= 500 ? 'Silver' : 'Bronze';
                                                const badgeCls = points >= 2000 ? 'bg-purple-500/10 text-purple-400 border border-purple-500/20' :
                                                                 points >= 1000 ? 'bg-yellow-500/10 text-yellow-400 border border-yellow-500/20' :
                                                                 points >= 500 ? 'bg-slate-700/30 text-slate-300 border border-slate-600/30' :
                                                                 'bg-orange-500/10 text-orange-400 border border-orange-500/20';
                                                return (
                                                    <tr key={c._id} className="hover:bg-slate-800/20 text-slate-300 text-sm">
                                                        <td className="px-5 py-3.5">
                                                            <p className="text-white font-semibold text-xs">{c.name}</p>
                                                            <div className="flex gap-2 text-[10px] text-slate-500 mt-0.5">
                                                                <span className="flex items-center gap-0.5"><Mail className="w-2.5 h-2.5" /> {c.email}</span>
                                                                {c.phone && <span className="flex items-center gap-0.5"><Smartphone className="w-2.5 h-2.5" /> {c.phone}</span>}
                                                            </div>
                                                        </td>
                                                        <td className="px-5 py-3.5 font-bold font-mono text-white">{points.toLocaleString('en-IN')}</td>
                                                        <td className="px-5 py-3.5 whitespace-nowrap">
                                                            <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${badgeCls}`}>{tier}</span>
                                                        </td>
                                                        <td className="px-5 py-3.5 font-mono text-xs">{c.referralCode || '—'}</td>
                                                        <td className="px-5 py-3.5 text-xs">
                                                            {c.referredBy?.name ? `${c.referredBy.name} (${c.referredBy.email})` : 'Self'}
                                                        </td>
                                                        <td className="px-5 py-3.5 whitespace-nowrap text-xs">{new Date(c.createdAt).toLocaleDateString('en-IN')}</td>
                                                    </tr>
                                                );
                                            })}
                                            {filteredCustomers.length === 0 && (
                                                <tr>
                                                    <td colSpan="6" className="text-center py-10 text-slate-500">No customers match search criteria.</td>
                                                </tr>
                                            )}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </>
                    )}

                    {/* ── Tab 4: Audit Logs Feed ── */}
                    {activeTab === 'audit' && (
                        <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-md">
                            <div className="overflow-x-auto">
                                <table className="w-full text-left border-collapse">
                                    <thead>
                                        <tr className="border-b border-slate-800 bg-slate-950">
                                            <th className="px-5 py-4 text-xs font-semibold text-slate-400 uppercase">Timestamp</th>
                                            <th className="px-5 py-4 text-xs font-semibold text-slate-400 uppercase">User / Operator</th>
                                            <th className="px-5 py-4 text-xs font-semibold text-slate-400 uppercase">Action Type</th>
                                            <th className="px-5 py-4 text-xs font-semibold text-slate-400 uppercase">Activity Log Details</th>
                                            <th className="px-5 py-4 text-xs font-semibold text-slate-400 uppercase">IP Address</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-800">
                                        {auditLogs.map(l => {
                                            const actionColors = {
                                                'LOGIN': 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20',
                                                'LOGOUT': 'bg-slate-800 text-slate-400 border border-slate-700/50',
                                                'TRANSACTION_CREATE': 'bg-blue-500/10 text-blue-400 border border-blue-500/20',
                                                'TRANSACTION_EDIT': 'bg-yellow-500/10 text-yellow-400 border border-yellow-500/20',
                                                'TRANSACTION_DELETE': 'bg-red-500/10 text-red-400 border border-red-500/20',
                                                'PRICE_UPDATE': 'bg-purple-500/10 text-purple-400 border border-purple-500/20',
                                                'SETTINGS_UPDATE': 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20',
                                                'REDEMPTION_APPROVAL': 'bg-orange-500/10 text-orange-400 border border-orange-500/20'
                                            };
                                            const badgeCls = actionColors[l.action] || 'bg-slate-800 text-slate-300';
                                            return (
                                                <tr key={l._id} className="hover:bg-slate-800/20 text-slate-300 text-sm">
                                                    <td className="px-5 py-3.5 whitespace-nowrap text-xs font-mono">{formatDate(l.createdAt)}</td>
                                                    <td className="px-5 py-3.5">
                                                        <p className="text-white font-semibold text-xs">{l.userId?.name || 'System'}</p>
                                                        <p className="text-slate-500 text-[10px] capitalize">{l.userId?.role || 'System'}</p>
                                                    </td>
                                                    <td className="px-5 py-3.5 whitespace-nowrap">
                                                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${badgeCls}`}>{l.action}</span>
                                                    </td>
                                                    <td className="px-5 py-3.5 min-w-[300px] leading-relaxed text-xs">{l.details}</td>
                                                    <td className="px-5 py-3.5 whitespace-nowrap font-mono text-xs">{l.ipAddress || '—'}</td>
                                                </tr>
                                            );
                                        })}
                                        {auditLogs.length === 0 && (
                                            <tr>
                                                <td colSpan="5" className="text-center py-10 text-slate-500">No activity logs found.</td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}

                </div>
            )}
        </div>
    );
};

export default Reports;
