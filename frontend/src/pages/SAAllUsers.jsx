import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Users, Search, Shield, UserCheck, Building2, Loader2, Mail } from 'lucide-react';
import apiClient from "../api/index";

const roleColors = {
    owner:      'bg-orange-500/20 text-orange-400 border-orange-500/30',
    staff:      'bg-blue-500/20 text-blue-400 border-blue-500/30',
    customer:   'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
    superadmin: 'bg-purple-500/20 text-purple-400 border-purple-500/30',
};

export default function SAAllUsers() {
    const [users, setUsers]   = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [roleFilter, setRoleFilter] = useState('');
    const [pumps, setPumps] = useState([]);
    const [pumpFilter, setPumpFilter] = useState('');

    useEffect(() => {
        const fetchPumps = async () => {
            try {
                const { data } = await apiClient.get('/super-admin/pumps', { params: { limit: 1000 } });
                setPumps(data.pumps || []);
            } catch (e) {
                console.error('Error fetching pumps:', e);
            }
        };
        fetchPumps();
    }, []);

    useEffect(() => {
        const fetch = async () => {
            setLoading(true);
            try {
                const { data } = await apiClient.get('/super-admin/users', { 
                    params: { search, role: roleFilter, pumpId: pumpFilter, limit: 1000 } 
                });
                setUsers(data.users || []);
            } catch (e) { console.error(e); }
            finally { setLoading(false); }
        };
        fetch();
    }, [search, roleFilter, pumpFilter]);

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-xl sm:text-2xl font-bold text-white">All Users</h1>
                <p className="text-slate-400 text-xs sm:text-sm mt-1">View all owners, staff, and customers across the platform</p>
            </div>

            {/* Summary */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {['owner', 'staff', 'customer', 'superadmin'].map(role => (
                    <div key={role} className="bg-slate-900 border border-slate-800 rounded-2xl p-3 sm:p-4 flex items-center gap-3 sm:gap-4 min-w-0">
                        <div className={`w-8 h-8 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center border ${roleColors[role]} flex-shrink-0`}>
                            {role === 'customer' ? <UserCheck className="w-4 h-4 sm:w-5 sm:h-5" /> : role === 'superadmin' ? <Shield className="w-4 h-4 sm:w-5 sm:h-5" /> : <Users className="w-4 h-4 sm:w-5 sm:h-5" />}
                        </div>
                        <div className="min-w-0">
                            <p className="text-lg sm:text-2xl font-bold text-white truncate">{users.filter(u => u.role === role).length}</p>
                            <p className="text-slate-400 text-[10px] sm:text-xs capitalize truncate">{role}s</p>
                        </div>
                    </div>
                ))}
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
                <div className="p-5 border-b border-slate-800 flex flex-wrap gap-3 items-center justify-between">
                    <h2 className="text-white font-semibold">Users ({users.length})</h2>
                    <div className="flex flex-wrap gap-2.5 w-full sm:w-auto">
                        <div className="relative flex-1 sm:w-52 min-w-[140px]">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search users..."
                                className="bg-slate-800 border border-slate-700 text-white placeholder-slate-500 rounded-xl pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:border-orange-500 w-full" />
                        </div>
                        <select value={pumpFilter} onChange={e => setPumpFilter(e.target.value)}
                            className="bg-slate-800 border border-slate-700 text-slate-300 rounded-xl px-3 py-2.5 text-sm focus:outline-none w-full sm:w-auto">
                            <option value="">All Pumps</option>
                            {pumps.map(pump => (
                                <option key={pump._id} value={pump._id}>
                                    {pump.name}
                                </option>
                            ))}
                        </select>
                        <select value={roleFilter} onChange={e => setRoleFilter(e.target.value)}
                            className="bg-slate-800 border border-slate-700 text-slate-300 rounded-xl px-3 py-2.5 text-sm focus:outline-none w-full sm:w-auto">
                            <option value="">All Roles</option>
                            <option value="owner">Owner</option>
                            <option value="staff">Staff</option>
                            <option value="customer">Customer</option>
                        </select>
                    </div>
                </div>

                {loading ? (
                    <div className="p-16 flex justify-center"><Loader2 className="w-8 h-8 text-orange-500 animate-spin" /></div>
                ) : users.length === 0 ? (
                    <div className="p-12 text-center">
                        <Users className="w-12 h-12 text-slate-700 mx-auto mb-3" />
                        <p className="text-slate-500">No users found</p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead>
                                <tr className="border-b border-slate-800">
                                    {['USER', 'ROLE', 'PUMP', 'JOINED'].map(h => (
                                        <th key={h} className="text-left text-xs font-semibold text-slate-400 px-5 py-3">{h}</th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {users.map(u => (
                                    <tr key={u._id} className="border-b border-slate-800/50 hover:bg-slate-800/30 transition-colors">
                                        <td className="px-5 py-4">
                                            <div className="flex items-center gap-3">
                                                <div className="w-9 h-9 rounded-full bg-gradient-to-br from-orange-500 to-red-500 flex items-center justify-center text-white text-sm font-bold flex-shrink-0">
                                                    {u.name?.charAt(0)?.toUpperCase()}
                                                </div>
                                                <div>
                                                    <p className="text-white font-medium text-sm">{u.name}</p>
                                                    <p className="text-slate-500 text-xs flex items-center gap-1"><Mail className="w-3 h-3" />{u.email}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-5 py-4">
                                            <span className={`text-xs px-2.5 py-1 rounded-full border font-medium ${roleColors[u.role] || 'bg-slate-700 text-slate-300 border-slate-600'}`}>
                                                {u.role}
                                            </span>
                                        </td>
                                        <td className="px-5 py-4">
                                            {u.pumpId ? (
                                                <div className="flex items-center gap-2">
                                                    <Building2 className="w-3.5 h-3.5 text-slate-500" />
                                                    <span className="text-slate-300 text-sm">{u.pumpId.name}</span>
                                                </div>
                                            ) : <span className="text-slate-600 text-sm">—</span>}
                                        </td>
                                        <td className="px-5 py-4 text-slate-400 text-xs">
                                            {u.createdAt ? new Date(u.createdAt).toLocaleDateString('en-IN') : '—'}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
}
