import { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { getAnalytics } from '../api/transactions';
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
    ResponsiveContainer, PieChart, Pie, Cell, AreaChart, Area,
    LineChart, Line, RadialBarChart, RadialBar
} from 'recharts';
import {
    Loader2, TrendingUp, TrendingDown, IndianRupee,
    Droplet, Users, Star, Zap, RefreshCw, BarChart3,
    Award, Target, Activity, Calendar, ArrowUpRight,
    ArrowDownRight, Fuel, Gift, Clock
} from 'lucide-react';

// ── Palette ───────────────────────────────────────────────────
const FUEL_COLORS  = {
    Petrol:            '#15803d',
    'Premium Petrol':  '#ef4444',
    Premium:           '#ef4444',
    Diesel:            '#1e40af',
    CNG:               '#eab308',
    LPG:               '#4ade80',
    rpg:               '#4ade80',
    RPG:               '#4ade80',
    'EV Charging':     '#22c55e',
    Electric:          '#22c55e',
    EV:                '#22c55e',
    ev:                '#22c55e'
};
const CHART_STYLE  = {
    tooltip: { backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '12px', color: '#e2e8f0' },
    grid:    '#1e293b',
    axis:    '#475569',
};

// ── Custom Recharts tooltip ───────────────────────────────────
const DarkTooltip = ({ active, payload, label, prefix = '₹', suffix = '' }) => {
    if (!active || !payload?.length) return null;
    return (
        <div className="bg-slate-800 border border-slate-700 rounded-xl p-3 shadow-2xl">
            {label && <p className="text-slate-400 text-xs mb-2 font-medium">{label}</p>}
            {payload.map((p, i) => (
                <div key={i} className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full" style={{ backgroundColor: p.color }} />
                    <span className="text-slate-400 text-xs">{p.name}:</span>
                    <span className="text-white text-xs font-bold">
                        {prefix}{typeof p.value === 'number' ? p.value.toLocaleString('en-IN') : p.value}{suffix}
                    </span>
                </div>
            ))}
        </div>
    );
};

// ── Stat card ─────────────────────────────────────────────────
const StatCard = ({ label, value, sub, icon: Icon, color, trend, trendLabel, delay = 0 }) => (
    <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay }}
        className="bg-slate-900 border border-slate-800 rounded-2xl p-5 hover:border-slate-700 transition-colors">
        <div className="flex items-start justify-between mb-3">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ backgroundColor: color + '20' }}>
                <Icon className="w-5 h-5" style={{ color }} />
            </div>
            {trend !== undefined && (
                <div className={`flex items-center gap-1 text-xs font-semibold px-2 py-1 rounded-lg ${trend >= 0 ? 'text-emerald-400 bg-emerald-400/10' : 'text-red-400 bg-red-400/10'}`}>
                    {trend >= 0 ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
                    {Math.abs(trend)}%
                </div>
            )}
        </div>
        <p className="text-2xl font-extrabold text-white mb-0.5">{value}</p>
        <p className="text-slate-400 text-sm">{label}</p>
        {sub && <p className="text-slate-600 text-xs mt-1">{sub}</p>}
        {trendLabel && <p className="text-slate-600 text-xs mt-1">{trendLabel}</p>}
    </motion.div>
);

// ── Chart card wrapper ────────────────────────────────────────
const ChartCard = ({ title, subtitle, children, action, delay = 0 }) => (
    <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay }}
        className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
        <div className="flex items-center justify-between mb-5">
            <div>
                <h3 className="text-white font-semibold">{title}</h3>
                {subtitle && <p className="text-slate-500 text-xs mt-0.5">{subtitle}</p>}
            </div>
            {action}
        </div>
        {children}
    </motion.div>
);

// ── Main component ────────────────────────────────────────────
const Analytics = () => {
    const { pump } = useAuth();
    const themeColor = pump?.themeColor || '#15803d';

    const [analytics, setAnalytics] = useState(null);
    const [loading, setLoading]     = useState(true);
    const [chartMode, setChartMode] = useState('sales');   // 'sales' | 'liters'
    const [refreshing, setRefreshing] = useState(false);

    const fetchAnalytics = async (showSpin = true) => {
        if (showSpin) setLoading(true); else setRefreshing(true);
        try {
            const { data } = await getAnalytics();
            setAnalytics(data);
        } catch (e) { console.error(e); }
        finally { setLoading(false); setRefreshing(false); }
    };

    useEffect(() => { fetchAnalytics(); }, []);

    const stats        = analytics?.stats        || {};
    const chartData    = analytics?.chartData    || [];
    const fuelBreakdown = analytics?.fuelBreakdown || [];
    const topCustomers = analytics?.topCustomers  || [];

    // Derived: revenue split per fuel
    const totalFuelRevenue = useMemo(() => fuelBreakdown.reduce((s, f) => s + (f.total || 0), 0), [fuelBreakdown]);
    const totalFuelLiters  = useMemo(() => fuelBreakdown.reduce((s, f) => s + (f.liters || 0), 0), [fuelBreakdown]);

    // Derived: weekly peak
    const peakDay = useMemo(() => chartData.reduce((a, b) => (b.sales || 0) > (a.sales || 0) ? b : a, {}), [chartData]);
    const weekTotal = useMemo(() => chartData.reduce((s, d) => s + (d.sales || 0), 0), [chartData]);

    // Pie data
    const pieData = useMemo(() => fuelBreakdown.map(f => ({
        name: f._id,
        value: Number((f.liters || 0).toFixed(1)),
        revenue: f.total || 0,
    })), [fuelBreakdown]);

    // Radial data for fuel revenue share
    const radialData = useMemo(() => fuelBreakdown.map(f => ({
        name: f._id,
        value: totalFuelRevenue ? Math.round((f.total / totalFuelRevenue) * 100) : 0,
        fill: FUEL_COLORS[f._id] || '#64748b',
    })), [fuelBreakdown, totalFuelRevenue]);

    if (loading) return (
        <div className="flex items-center justify-center h-64">
            <div className="text-center">
                <Loader2 className="w-10 h-10 animate-spin mx-auto mb-3" style={{ color: themeColor }} />
                <p className="text-slate-500 text-sm">Loading analytics…</p>
            </div>
        </div>
    );

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-white flex items-center gap-2">
                        <BarChart3 className="w-6 h-6 text-orange-400" /> Analytics
                    </h1>
                    <p className="text-slate-400 text-sm mt-1">
                        Detailed performance insights for <span className="text-white font-medium">{pump?.name}</span>
                    </p>
                </div>
                <button onClick={() => fetchAnalytics(false)}
                    className="flex items-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-sm border border-slate-700 transition-colors self-start">
                    <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} /> Refresh
                </button>
            </div>

            {/* ── KPI row ── */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <StatCard delay={0}   label="Total Revenue"      value={`₹${(stats.totalSales || 0).toLocaleString('en-IN')}`}   icon={IndianRupee} color={themeColor}  sub={`₹${weekTotal.toLocaleString('en-IN')} this week`} />
                <StatCard delay={0.05} label="Total Litres Sold"  value={`${(stats.totalLiters || 0).toFixed(0)} L`}               icon={Droplet}     color="#3b82f6"  sub={`${totalFuelLiters.toFixed(0)} L this week`} />
                <StatCard delay={0.1}  label="Total Customers"    value={(stats.totalCustomers || 0).toLocaleString('en-IN')}       icon={Users}       color="#10b981"  sub={`+${stats.newCustomers || 0} today`} />
                <StatCard delay={0.15} label="Points Issued"      value={(stats.totalPoints || 0).toLocaleString('en-IN')}          icon={Star}        color="#f59e0b"  sub={`${(stats.redeemedValue || 0).toLocaleString('en-IN')} pts redeemed`} />
            </div>

            {/* ── Secondary KPIs ── */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                    { label: "Today's Transactions", value: stats.transactionsToday || 0,  icon: Activity,  color: '#8b5cf6' },
                    { label: 'New Customers Today',  value: stats.newCustomers || 0,        icon: Users,     color: '#06b6d4' },
                    { label: 'Redeemed Points',      value: (stats.redeemedValue || 0).toLocaleString('en-IN'), icon: Gift, color: '#ec4899' },
                    { label: 'Peak Day (Week)',       value: peakDay.name || '—',            icon: TrendingUp, color: '#f59e0b', sub: peakDay.sales ? `₹${Number(peakDay.sales).toLocaleString('en-IN')}` : '' },
                ].map((s, i) => (
                    <motion.div key={s.label} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 + i * 0.05 }}
                        className="bg-slate-900 border border-slate-800 rounded-2xl p-4 hover:border-slate-700 transition-colors">
                        <div className="flex items-center gap-2 mb-2">
                            <s.icon className="w-4 h-4" style={{ color: s.color }} />
                            <p className="text-slate-400 text-xs font-medium">{s.label}</p>
                        </div>
                        <p className="text-xl font-extrabold text-white">{s.value}</p>
                        {s.sub && <p className="text-slate-500 text-xs mt-0.5">{s.sub}</p>}
                    </motion.div>
                ))}
            </div>

            {/* ── Row 1: Weekly chart + Fuel pie ── */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

                {/* Weekly area/line chart (spans 2 cols) */}
                <ChartCard delay={0.25} className="lg:col-span-2"
                    title="Weekly Performance"
                    subtitle={`Last 7 days · Week total ₹${weekTotal.toLocaleString('en-IN')}`}
                    action={
                        <div className="flex gap-1.5">
                            {[['sales','Revenue'],['liters','Liters']].map(([k, lbl]) => (
                                <button key={k} onClick={() => setChartMode(k)}
                                    className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-all border ${chartMode === k ? 'text-white border-transparent' : 'text-slate-400 border-slate-700 hover:text-white'}`}
                                    style={chartMode === k ? { backgroundColor: themeColor } : {}}>
                                    {lbl}
                                </button>
                            ))}
                        </div>
                    }>
                    <div className="lg:col-span-2">
                        <ResponsiveContainer width="100%" height={280}>
                            <AreaChart data={chartData} margin={{ top: 5, right: 10, bottom: 0, left: 0 }}>
                                <defs>
                                    <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%"  stopColor={themeColor} stopOpacity={0.25} />
                                        <stop offset="95%" stopColor={themeColor} stopOpacity={0}    />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" stroke={CHART_STYLE.grid} vertical={false} />
                                <XAxis dataKey="name" stroke={CHART_STYLE.axis} tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                                <YAxis stroke={CHART_STYLE.axis} tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false}
                                    tickFormatter={v => chartMode === 'sales'
                                        ? `₹${v >= 1000 ? (v/1000).toFixed(0)+'k' : v}`
                                        : `${v}L`} />
                                <Tooltip content={<DarkTooltip prefix={chartMode === 'sales' ? '₹' : ''} suffix={chartMode === 'liters' ? ' L' : ''} />} />
                                <Area type="monotone" dataKey={chartMode} name={chartMode === 'sales' ? 'Revenue' : 'Litres'}
                                    stroke={themeColor} strokeWidth={2.5} fill="url(#areaGrad)" dot={{ fill: themeColor, r: 3 }} activeDot={{ r: 5 }} />
                                {chartMode === 'sales' && (
                                    <Line type="monotone" dataKey="goal" name="Goal" stroke="#334155" strokeDasharray="4 4" strokeWidth={1.5} dot={false} />
                                )}
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </ChartCard>

                {/* Fuel distribution donut */}
                <ChartCard delay={0.3} title="Fuel Mix" subtitle="Volume distribution (Litres)">
                    <ResponsiveContainer width="100%" height={200}>
                        <PieChart>
                            <Pie data={pieData} cx="50%" cy="50%" innerRadius={55} outerRadius={85}
                                dataKey="value" nameKey="name" paddingAngle={3}>
                                {pieData.map((entry) => (
                                    <Cell key={entry.name} fill={FUEL_COLORS[entry.name] || '#64748b'} />
                                ))}
                            </Pie>
                            <Tooltip content={({ active, payload }) => active && payload?.length ? (
                                <div className="bg-slate-800 border border-slate-700 rounded-xl p-3 text-xs">
                                    <p className="text-white font-bold">{payload[0].name}</p>
                                    <p className="text-slate-400">{payload[0].value} L</p>
                                    <p className="text-slate-400">₹{payload[0].payload.revenue?.toLocaleString('en-IN')}</p>
                                </div>
                            ) : null} />
                        </PieChart>
                    </ResponsiveContainer>
                    {/* Legend */}
                    <div className="space-y-2 mt-2">
                        {pieData.map(f => (
                            <div key={f.name} className="flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                    <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: FUEL_COLORS[f.name] || '#64748b' }} />
                                    <span className="text-slate-400 text-xs">{f.name}</span>
                                </div>
                                <div className="flex items-center gap-3">
                                    <span className="text-slate-500 text-xs">{f.value} L</span>
                                    <span className="text-white text-xs font-bold">
                                        {totalFuelLiters ? Math.round((f.value / totalFuelLiters) * 100) : 0}%
                                    </span>
                                </div>
                            </div>
                        ))}
                    </div>
                </ChartCard>
            </div>

            {/* ── Row 2: Revenue bar + Top customers ── */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

                {/* Revenue by fuel bar chart */}
                <ChartCard delay={0.35} title="Revenue by Fuel Type" subtitle="Total ₹ collected per fuel">
                    <ResponsiveContainer width="100%" height={260}>
                        <BarChart data={fuelBreakdown} margin={{ top: 5, right: 10, bottom: 0, left: 0 }}>
                            <CartesianGrid strokeDasharray="3 3" stroke={CHART_STYLE.grid} vertical={false} />
                            <XAxis dataKey="_id" stroke={CHART_STYLE.axis} tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                            <YAxis stroke={CHART_STYLE.axis} tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false}
                                tickFormatter={v => `₹${v >= 1000 ? (v/1000).toFixed(0)+'k' : v}`} />
                            <Tooltip content={({ active, payload, label }) => active && payload?.length ? (
                                <div className="bg-slate-800 border border-slate-700 rounded-xl p-3 text-xs">
                                    <p className="text-white font-bold mb-1">{label}</p>
                                    <p className="text-slate-300">Revenue: ₹{Number(payload[0]?.value).toLocaleString('en-IN')}</p>
                                    <p className="text-slate-400">Transactions: {payload[0]?.payload?.count}</p>
                                    <p className="text-slate-400">Litres: {Number(payload[0]?.payload?.liters).toFixed(1)} L</p>
                                </div>
                            ) : null} />
                            <Bar dataKey="total" name="Revenue" radius={[8, 8, 0, 0]} maxBarSize={60}>
                                {fuelBreakdown.map((entry) => (
                                    <Cell key={entry._id} fill={FUEL_COLORS[entry._id] || themeColor} />
                                ))}
                            </Bar>
                        </BarChart>
                    </ResponsiveContainer>

                    {/* Fuel summary pills */}
                    <div className="flex flex-wrap gap-2 mt-3">
                        {fuelBreakdown.map(f => (
                            <div key={f._id} className="flex items-center gap-2 px-3 py-2 rounded-xl border"
                                style={{ backgroundColor: (FUEL_COLORS[f._id] || '#64748b') + '10', borderColor: (FUEL_COLORS[f._id] || '#64748b') + '30' }}>
                                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: FUEL_COLORS[f._id] || '#64748b' }} />
                                <span className="text-xs font-medium" style={{ color: FUEL_COLORS[f._id] || '#64748b' }}>{f._id}</span>
                                <span className="text-slate-400 text-xs">{f.count} txns</span>
                            </div>
                        ))}
                    </div>
                </ChartCard>

                {/* Top customers leaderboard */}
                <ChartCard delay={0.4} title="Top Customers by Points" subtitle="Loyalty leaderboard">
                    {topCustomers.length === 0 ? (
                        <div className="flex items-center justify-center h-40 text-slate-600">
                            <div className="text-center">
                                <Star className="w-8 h-8 mx-auto mb-2" />
                                <p className="text-sm text-white">No customers yet</p>
                            </div>
                        </div>
                    ) : (
                        <div className="space-y-3">
                            {topCustomers.map((c, i) => {
                                const pct = topCustomers[0]?.points ? (c.points / topCustomers[0].points) * 100 : 0;
                                const medals = ['🥇', '🥈', '🥉'];
                                return (
                                    <motion.div key={c._id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.4 + i * 0.06 }}
                                        className="flex items-center gap-3">
                                        <span className="text-lg w-6 flex-shrink-0">{medals[i] || <span className="text-slate-600 text-sm font-bold">{i + 1}</span>}</span>
                                        <div className="w-8 h-8 rounded-xl flex items-center justify-center text-white text-xs font-bold flex-shrink-0"
                                            style={{ backgroundColor: themeColor + '30', color: themeColor }}>
                                            {c.name?.charAt(0)?.toUpperCase()}
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center justify-between mb-1">
                                                <p className="text-white text-sm font-medium truncate">{c.name}</p>
                                                <span className="text-white text-sm font-bold ml-2 flex-shrink-0">{c.points?.toLocaleString('en-IN')} pts</span>
                                            </div>
                                            <div className="w-full bg-slate-800 rounded-full h-1.5">
                                                <motion.div className="h-1.5 rounded-full" initial={{ width: 0 }} animate={{ width: `${pct}%` }} transition={{ duration: 0.8, delay: 0.5 + i * 0.08 }}
                                                    style={{ backgroundColor: i === 0 ? '#f59e0b' : i === 1 ? '#94a3b8' : i === 2 ? '#f97316' : themeColor }} />
                                            </div>
                                        </div>
                                    </motion.div>
                                );
                            })}
                        </div>
                    )}
                </ChartCard>
            </div>

            {/* ── Row 3: Transactions today highlight + Litres per fuel bar ── */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

                {/* Litres by fuel bar */}
                <ChartCard delay={0.45} title="Litres Dispensed by Fuel" subtitle="Volume breakdown per fuel type">
                    <ResponsiveContainer width="100%" height={220}>
                        <BarChart data={fuelBreakdown} layout="vertical" margin={{ top: 0, right: 30, bottom: 0, left: 10 }}>
                            <CartesianGrid strokeDasharray="3 3" stroke={CHART_STYLE.grid} horizontal={false} />
                            <XAxis type="number" stroke={CHART_STYLE.axis} tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false}
                                tickFormatter={v => `${v}L`} />
                            <YAxis type="category" dataKey="_id" stroke={CHART_STYLE.axis} tick={{ fontSize: 12, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                            <Tooltip content={({ active, payload, label }) => active && payload?.length ? (
                                <div className="bg-slate-800 border border-slate-700 rounded-xl p-3 text-xs">
                                    <p className="text-white font-bold">{label}</p>
                                    <p className="text-slate-300">{Number(payload[0]?.value).toFixed(1)} Litres</p>
                                </div>
                            ) : null} />
                            <Bar dataKey="liters" name="Litres" radius={[0, 6, 6, 0]} maxBarSize={32}>
                                {fuelBreakdown.map(f => (
                                    <Cell key={f._id} fill={FUEL_COLORS[f._id] || themeColor} />
                                ))}
                            </Bar>
                        </BarChart>
                    </ResponsiveContainer>
                </ChartCard>

                {/* Summary insight cards */}
                <ChartCard delay={0.5} title="Business Insights" subtitle="Key metrics at a glance">
                    <div className="space-y-3">
                        {[
                            { label: 'Avg Transaction Value', value: stats.transactionsToday
                                ? `₹${(stats.totalSales / (stats.transactionsToday || 1)).toFixed(0)}`
                                : '—', icon: IndianRupee, color: themeColor, sub: 'All-time average' },
                            { label: 'Points per ₹100',       value: '1 pt',              icon: Star,      color: '#f59e0b', sub: 'Current earn rate' },
                            { label: 'Redemption Rate',        value: stats.totalPoints
                                ? `${((stats.redeemedValue / stats.totalPoints) * 100).toFixed(1)}%`
                                : '0%', icon: Gift, color: '#ec4899', sub: 'Points redeemed vs issued' },
                            { label: 'Avg Points / Customer',  value: stats.totalCustomers
                                ? Math.round(stats.totalPoints / stats.totalCustomers).toLocaleString('en-IN')
                                : '0', icon: Users, color: '#10b981', sub: 'Loyalty engagement' },
                            { label: 'Avg Litres / Transaction', value: stats.transactionsToday && stats.totalLiters
                                ? `${(stats.totalLiters / stats.transactionsToday).toFixed(1)} L`
                                : `${stats.totalLiters ? (stats.totalLiters / Math.max(1, stats.transactionsToday || 1)).toFixed(1) : 0} L`,
                                icon: Droplet, color: '#3b82f6', sub: 'Fill size average' },
                        ].map((ins, i) => (
                            <motion.div key={ins.label} initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.5 + i * 0.05 }}
                                className="flex items-center gap-3 p-3 bg-slate-800/50 rounded-xl">
                                <div className="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0" style={{ backgroundColor: ins.color + '20' }}>
                                    <ins.icon className="w-4 h-4" style={{ color: ins.color }} />
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="text-slate-400 text-xs">{ins.label}</p>
                                    <p className="text-white text-xs text-slate-500">{ins.sub}</p>
                                </div>
                                <span className="text-white font-bold text-sm flex-shrink-0">{ins.value}</span>
                            </motion.div>
                        ))}
                    </div>
                </ChartCard>
            </div>

            {/* ── Footer note ── */}
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6 }}
                className="flex items-center gap-2 text-slate-600 text-xs">
                <Clock className="w-3.5 h-3.5" />
                Data reflects all-time records for <span className="text-slate-400 font-medium mx-1">{pump?.name}</span>. Weekly chart shows last 7 days (IST).
            </motion.div>
        </div>
    );
};

export default Analytics;
