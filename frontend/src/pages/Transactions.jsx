import { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { useSearch } from '../context/SearchContext';
import config from '../config';
import TransactionTable from '../components/TransactionTable';
import { Plus, Filter, Download, User, Droplet, CreditCard, ChevronRight } from 'lucide-react';

const Transactions = () => {
    const { user } = useAuth();
    const { searchQuery } = useSearch();
    const [transactions, setTransactions] = useState([]);
    const [view, setView] = useState('list');
    const [formData, setFormData] = useState({ userId: '', fuelType: 'Petrol', liters: '', amount: '' });
    const [customers, setCustomers] = useState([]);

    useEffect(() => {
        fetchTransactions();
        if (user.role === 'admin') {
            fetchCustomers();
        }
    }, [user]);

    const fetchTransactions = async () => {
        try {
            const configHeaders = { headers: { Authorization: `Bearer ${user.token}` } };
            const url = user.role === 'admin'
                ? `${config.API_URL}/transactions`
                : `${config.API_URL}/transactions/user/${user._id}`;
            const { data } = await axios.get(url, configHeaders);
            setTransactions(data);
        } catch (error) {
            console.error("Error fetching transactions", error);
        }
    };

    const fetchCustomers = async () => {
        try {
            const configHeaders = { headers: { Authorization: `Bearer ${user.token}` } };
            const { data } = await axios.get(`${config.API_URL}/admin/customers`, configHeaders);
            setCustomers(data);
        } catch (error) {
            console.error("Error fetching customers", error);
        }
    };

    const handleAddTransaction = async (e) => {
        e.preventDefault();
        try {
            const configHeaders = { headers: { Authorization: `Bearer ${user.token}` } };

            if (formData._id) {
                // Update existing
                await axios.put(`${config.API_URL}/transactions/${formData._id}`, formData, configHeaders);
            } else {
                // Create new
                await axios.post(`${config.API_URL}/transactions`, formData, configHeaders);
            }

            setView('list');
            setFormData({ userId: '', fuelType: 'Petrol', liters: '', amount: '' }); // Clear form including _id
            fetchTransactions();
        } catch (error) {
            console.error("Error saving transaction", error);
            alert("Failed to save transaction");
        }
    };

    // Filter transactions based on search query
    const filteredTransactions = transactions.filter(transaction => {
        const lowerQuery = searchQuery.toLowerCase();
        return (
            (transaction.userId?.name && transaction.userId.name.toLowerCase().includes(lowerQuery)) ||
            (transaction.userId?.email && transaction.userId.email.toLowerCase().includes(lowerQuery)) ||
            (transaction.fuelType && transaction.fuelType.toLowerCase().includes(lowerQuery)) ||
            (transaction.amount && transaction.amount.toString().includes(lowerQuery))
        );
    });

    // Calculate dynamic values for preview
    const selectedCustomer = customers.find(c => c._id === formData.userId);
    const estimatedPoints = formData.amount ? Math.floor(parseInt(formData.amount) / 100) : 0;

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h2 className="text-2xl font-bold text-gray-900">Transactions</h2>
                    <p className="text-gray-500 text-sm">Monitor recent fuel purchases and activity</p>
                </div>
                <div className="flex gap-2">
                    {user.role === 'admin' && (
                        <button
                            onClick={() => setView(view === 'list' ? 'add' : 'list')}
                            className="btn-primary flex items-center"
                        >
                            {view === 'list' ? <><Plus className="w-4 h-4 mr-2" /> Add Transaction</> : 'View List'}
                        </button>
                    )}
                </div>
            </div>

            {view === 'add' && user.role === 'admin' ? (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Left: Form Area */}
                    <div className="lg:col-span-2 space-y-6">
                        <div className="card">
                            <h3 className="text-lg font-bold mb-6 text-gray-900 flex items-center gap-2">
                                <span className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 text-sm">1</span>
                                {formData._id ? 'Update Transaction' : 'Transaction Details'}
                            </h3>
                            <form onSubmit={handleAddTransaction} className="space-y-6">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">Select Customer</label>
                                    <div className="relative">
                                        <User className="absolute left-4 top-3.5 h-5 w-5 text-gray-400" />
                                        <select
                                            required
                                            className="input-field pl-12 h-12 text-base"
                                            value={formData.userId}
                                            onChange={(e) => setFormData({ ...formData, userId: e.target.value })}
                                        >
                                            <option value="">Search or select customer...</option>
                                            {customers.map(c => (
                                                <option key={c._id} value={c._id}>{c.name} ({c.email})</option>
                                            ))}
                                        </select>
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">Fuel Type</label>
                                        <div className="grid grid-cols-3 gap-2">
                                            {['Petrol', 'Diesel', 'CNG'].map((type) => (
                                                <button
                                                    key={type}
                                                    type="button"
                                                    onClick={() => setFormData({ ...formData, fuelType: type })}
                                                    className={`py-3 rounded-xl border text-sm font-semibold transition-all ${formData.fuelType === type
                                                        ? 'border-blue-500 bg-blue-50 text-blue-700 ring-2 ring-blue-200'
                                                        : 'border-gray-200 hover:border-blue-300 text-gray-600'
                                                        }`}
                                                >
                                                    {type}
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">Quantity (Liters/Kg)</label>
                                        <div className="relative">
                                            <Droplet className="absolute left-4 top-3.5 h-5 w-5 text-gray-400" />
                                            <input
                                                type="number" step="0.01" required
                                                className="input-field pl-12 h-12 text-base"
                                                value={formData.liters}
                                                onChange={(e) => setFormData({ ...formData, liters: e.target.value })}
                                                placeholder="0.00"
                                            />
                                        </div>
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">Total Amount (₹)</label>
                                    <div className="relative">
                                        <CreditCard className="absolute left-4 top-3.5 h-5 w-5 text-gray-400" />
                                        <input
                                            type="number" required
                                            className="input-field pl-12 h-12 text-lg font-bold text-gray-900"
                                            value={formData.amount}
                                            onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                                            placeholder="₹ 0.00"
                                        />
                                    </div>
                                </div>

                                <div className="pt-4 flex gap-4">
                                    <button
                                        type="button"
                                        onClick={() => setView('list')}
                                        className="w-1/3 py-3 rounded-xl border border-gray-200 font-semibold text-gray-600 hover:bg-gray-50"
                                    >
                                        Cancel
                                    </button>
                                    <button type="submit" className="flex-1 btn-primary py-3 text-lg shadow-xl shadow-blue-500/20">
                                        {formData._id ? 'Update Transaction' : 'Complete Transaction'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>

                    {/* Right: Preview Card */}
                    <div className="space-y-6">
                        <div className="card bg-gradient-to-br from-gray-900 to-gray-800 text-white border-0">
                            <h4 className="text-gray-400 uppercase text-xs font-bold tracking-wider mb-4">Transaction Summary</h4>

                            <div className="space-y-4 mb-8">
                                <div className="flex justify-between items-center border-b border-gray-700 pb-3">
                                    <span className="text-gray-400">Customer</span>
                                    <span className="font-semibold">{selectedCustomer?.name || '---'}</span>
                                </div>
                                <div className="flex justify-between items-center border-b border-gray-700 pb-3">
                                    <span className="text-gray-400">Fuel Type</span>
                                    <span className="font-semibold">{formData.fuelType}</span>
                                </div>
                                <div className="flex justify-between items-center border-b border-gray-700 pb-3">
                                    <span className="text-gray-400">Quantity</span>
                                    <span className="font-semibold">{formData.liters || '0'} L/Kg</span>
                                </div>
                                <div className="flex justify-between items-center pt-2">
                                    <span className="text-gray-300 text-lg">Total</span>
                                    <span className="text-2xl font-bold text-green-400">₹ {formData.amount || '0'}</span>
                                </div>
                            </div>

                            <div className="bg-white/10 rounded-xl p-4 backdrop-blur-sm">
                                <div className="flex items-center gap-3">
                                    <div className="p-2 bg-yellow-500/20 text-yellow-500 rounded-lg">
                                        <Plus size={20} />
                                    </div>
                                    <div>
                                        <p className="text-xs text-gray-400">Estimated Points</p>
                                        <p className="text-lg font-bold text-white">+{estimatedPoints} Pts</p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="bg-blue-50 p-4 rounded-xl border border-blue-100">
                            <h4 className="font-bold text-blue-900 mb-2 text-sm">Pro Tip</h4>
                            <p className="text-xs text-blue-700 leading-relaxed">
                                Ensure the liters match the dispenser reading exactly. Points will be automatically calculated and credited to the user's account immediately.
                            </p>
                        </div>
                    </div>
                </div>
            ) : (
                <div className="card p-0 overflow-hidden">
                    <TransactionTable
                        transactions={filteredTransactions}
                        showUser={user.role === 'admin'}
                        onEdit={(t) => {
                            setFormData({
                                userId: t.userId._id,
                                fuelType: t.fuelType,
                                liters: t.liters,
                                amount: t.amount,
                                _id: t._id
                            });
                            setView('add');
                        }}
                        onDelete={async (id) => {
                            if (window.confirm("Delete this transaction? Points will be deducted from user.")) {
                                try {
                                    await axios.delete(`${config.API_URL}/transactions/${id}`, {
                                        headers: { Authorization: `Bearer ${user.token}` }
                                    });
                                    setTransactions(transactions.filter(t => t._id !== id));
                                } catch (err) {
                                    console.error(err);
                                    alert("Failed to delete");
                                }
                            }
                        }}
                    />
                </div>
            )}
        </div >
    );
};

export default Transactions;
