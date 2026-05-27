import { AlertTriangle, CheckCircle, Clock, MessageSquare } from 'lucide-react';

const issues = [
    { id: 1, pump: 'Sai Filling Station', user: 'Sai Owner', type: 'Bug', desc: 'Customers unable to redeem loyalty points after the last update.', status: 'open', priority: 'high', date: '2026-05-24' },
    { id: 2, pump: 'HP Fuels Laxmi Nagar', user: 'Atharav Tyagi', type: 'Feature Request', desc: 'Need bulk CSV import for existing customer records.', status: 'in-progress', priority: 'medium', date: '2026-05-23' },
    { id: 3, pump: 'Green Fuel Station', user: 'Green Owner', type: 'Bug', desc: 'Transaction timestamps show incorrect timezone.', status: 'resolved', priority: 'low', date: '2026-05-22' },
    { id: 4, pump: 'Tyagi Petroleum', user: 'Tyagi Staff', type: 'Support', desc: 'How do I export the monthly revenue report as PDF?', status: 'resolved', priority: 'low', date: '2026-05-21' },
];

const statusStyle = {
    open:        'bg-red-500/10 text-red-400 border-red-500/30',
    'in-progress': 'bg-yellow-500/10 text-yellow-400 border-yellow-500/30',
    resolved:    'bg-emerald-500/10 text-emerald-400 border-emerald-500/30',
};
const priorityStyle = {
    high:   'bg-red-500/10 text-red-400',
    medium: 'bg-yellow-500/10 text-yellow-400',
    low:    'bg-slate-700 text-slate-400',
};

export default function SAIssues() {
    return (
        <div className="min-h-screen bg-slate-950 p-6">
            <div className="mb-6 flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-white">Reported Issues</h1>
                    <p className="text-slate-400 text-sm mt-1">Bugs, feature requests, and support tickets from pump owners</p>
                </div>
                <div className="flex gap-2">
                    <div className="px-3 py-1.5 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-xs font-semibold">
                        {issues.filter(i => i.status === 'open').length} Open
                    </div>
                    <div className="px-3 py-1.5 bg-yellow-500/10 border border-yellow-500/20 rounded-xl text-yellow-400 text-xs font-semibold">
                        {issues.filter(i => i.status === 'in-progress').length} In Progress
                    </div>
                </div>
            </div>

            <div className="space-y-3 max-w-4xl">
                {issues.map(issue => (
                    <div key={issue.id} className="bg-slate-900 border border-slate-800 rounded-2xl p-5 hover:border-slate-700 transition-all">
                        <div className="flex items-start justify-between gap-4">
                            <div className="flex items-start gap-3 flex-1 min-w-0">
                                <div className="w-9 h-9 rounded-xl bg-slate-800 flex items-center justify-center flex-shrink-0">
                                    <MessageSquare className="w-4 h-4 text-slate-400" />
                                </div>
                                <div className="flex-1 min-w-0">
                                    <div className="flex flex-wrap items-center gap-2 mb-1">
                                        <span className="text-white font-semibold text-sm">{issue.pump}</span>
                                        <span className="text-slate-600 text-xs">by {issue.user}</span>
                                        <span className={`text-xs px-2 py-0.5 rounded-md font-medium ${priorityStyle[issue.priority]}`}>{issue.priority}</span>
                                        <span className="text-xs px-2 py-0.5 rounded-md bg-slate-800 text-slate-400">{issue.type}</span>
                                    </div>
                                    <p className="text-slate-400 text-sm">{issue.desc}</p>
                                    <p className="text-slate-600 text-xs mt-2">{issue.date}</p>
                                </div>
                            </div>
                            <span className={`flex-shrink-0 text-xs px-2.5 py-1 rounded-full border font-medium ${statusStyle[issue.status]}`}>
                                {issue.status === 'open' ? 'Open' : issue.status === 'in-progress' ? 'In Progress' : 'Resolved'}
                            </span>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
