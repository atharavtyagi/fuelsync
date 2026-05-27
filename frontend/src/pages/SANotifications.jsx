import { Bell, CheckCircle, AlertTriangle, Info, Clock } from 'lucide-react';

const notifications = [
    { id: 1, type: 'warning', icon: AlertTriangle, color: 'text-yellow-400 bg-yellow-500/10 border-yellow-500/20', title: 'Trial expiring soon', desc: 'Sai Filling Station trial ends in 3 days. Consider following up.', time: '2 hours ago' },
    { id: 2, type: 'info',    icon: Info,          color: 'text-blue-400 bg-blue-500/10 border-blue-500/20',       title: 'New pump registered', desc: 'Green Fuel Station has completed registration on the Starter plan.', time: '5 hours ago' },
    { id: 3, type: 'success', icon: CheckCircle,   color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20', title: 'Plan upgraded', desc: 'Tyagi Petroleum upgraded from Standard to Enterprise.', time: '1 day ago' },
    { id: 4, type: 'warning', icon: AlertTriangle, color: 'text-yellow-400 bg-yellow-500/10 border-yellow-500/20', title: 'Payment failed', desc: 'HP Fuels Laxmi Nagar — payment for Standard plan failed. Retry pending.', time: '2 days ago' },
    { id: 5, type: 'info',    icon: Info,          color: 'text-blue-400 bg-blue-500/10 border-blue-500/20',       title: 'New customer activity spike', desc: 'Tyagi Petroleum saw 40% more transactions this week.', time: '3 days ago' },
];

export default function SANotifications() {
    return (
        <div className="min-h-screen bg-slate-950 p-6">
            <div className="mb-6 flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-white">Notifications</h1>
                    <p className="text-slate-400 text-sm mt-1">Platform-wide alerts and updates</p>
                </div>
                <div className="flex items-center gap-2 px-3 py-1.5 bg-orange-500/10 border border-orange-500/30 rounded-xl">
                    <Bell className="w-4 h-4 text-orange-400" />
                    <span className="text-orange-400 text-sm font-semibold">{notifications.length} new</span>
                </div>
            </div>

            <div className="space-y-3 max-w-3xl">
                {notifications.map(n => (
                    <div key={n.id} className={`p-4 rounded-2xl border ${n.color} flex items-start gap-4`}>
                        <div className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 border ${n.color}`}>
                            <n.icon className="w-4 h-4" />
                        </div>
                        <div className="flex-1">
                            <p className="text-white font-semibold text-sm">{n.title}</p>
                            <p className="text-slate-400 text-xs mt-0.5">{n.desc}</p>
                        </div>
                        <div className="flex items-center gap-1 text-slate-600 text-xs flex-shrink-0">
                            <Clock className="w-3 h-3" />{n.time}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
