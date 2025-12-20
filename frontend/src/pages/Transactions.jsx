import { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { useSearch } from '../context/SearchContext';
import config from '../config';
import TransactionTable from '../components/TransactionTable';
import { Plus, User, Droplet, CreditCard, Gift, Star, CheckCircle, Zap } from 'lucide-react';

const Transactions = () => {
    const { user } = useAuth();
    const { searchQuery } = useSearch();
    const [transactions, setTransactions] = useState([]);
    const [view, setView] = useState('list');
    const [formData, setFormData] = useState({
        userId: '',
        fuelType: 'Petrol',
        liters: '',
        amount: '',
        isDoublePoints: false,
        redeemedPoints: ''
    });
    const [customers, setCustomers] = useState([]);
    const [prices, setPrices] = useState({});
    const [approvedBalance, setApprovedBalance] = useState(0);

    // Fetch prices and customers on mount
    useEffect(() => {
        fetchTransactions();
        if (user.role === 'admin') {
            fetchCustomers();
            fetchPrices();
        }
    }, [user]);

    // Auto-calculate amount when liters or fuelType changes
    useEffect(() => {
        if (formData.liters && prices[formData.fuelType]) {
            const price = prices[formData.fuelType];
            const calculatedAmount = (parseFloat(formData.liters) * price).toFixed(2);
            setFormData(prev => ({ ...prev, amount: calculatedAmount }));
        }
    }, [formData.liters, formData.fuelType, prices]);

    // Fetch available approved balance when user is selected
    useEffect(() => {
        if (formData.userId) {
            const fetchBalance = async () => {
                try {
                    const configHeaders = { headers: { Authorization: `Bearer ${user.token}` } };
                    // alert(`Fetching balance for ${formData.userId}`); // Debug
                    console.log("Fetching balance...");
                    const { data } = await axios.get(`${config.API_URL}/rewards/available/${formData.userId}`, configHeaders);

                    console.log("Balance Data:", data);
                    // alert(`API returned: ${JSON.stringify(data)}`); // Debug

                    setApprovedBalance(data.available || 0);
                } catch (error) {
                    console.error("Error fetching available balance", error);
                    alert(`Error fetching balance: ${error.message}`);
                    setApprovedBalance(0);
                }
            };
            fetchBalance();
        } else {
            setApprovedBalance(0);
        }
    }, [formData.userId, user.token]);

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

    const fetchPrices = async () => {
        try {
            const { data } = await axios.get(`${config.API_URL}/prices`);
            const priceMap = {};
            data.forEach(p => priceMap[p.fuelType] = p.price);
            setPrices(priceMap);
        } catch (error) {
            console.error("Error fetching prices", error);
        }
    };

    const handleAddTransaction = async (e) => {
        e.preventDefault();
        try {
            const configHeaders = { headers: { Authorization: `Bearer ${user.token}` } };

            // Calculate final payable amount (after redemption)
            // Note: Currently backend handles redemption deduction from points, 
            // but for record keeping, 'amount' is usually the paid amount.
            // If redemption is a discount, we might want to store original amount vs paid amount.
            // For this implementation, we send the calculated amount as the transaction value.

            let finalPayload = { ...formData };
            if (formData.redeemedPoints) {
                // Assuming 1 Point = ₹1 Rupee discount
                const discount = parseInt(formData.redeemedPoints);
                // Ensure amount doesn't go negative
                const originalAmount = parseFloat(formData.amount);
                const finalAmount = Math.max(0, originalAmount - discount);
                finalPayload.amount = finalAmount; // Update amount to be the paid amount
            }

            if (formData._id) {
                await axios.put(`${config.API_URL}/transactions/${formData._id}`, finalPayload, configHeaders);
            } else {
                await axios.post(`${config.API_URL}/transactions`, finalPayload, configHeaders);
            }

            setView('list');
            setFormData({
                userId: '',
                fuelType: 'Petrol',
                liters: '',
                amount: '',
                isDoublePoints: false,
                redeemedPoints: ''
            });
            fetchTransactions();
        } catch (error) {
            console.error("Error saving transaction", error);
            alert(error.response?.data?.message || "Failed to save transaction");
        }
    };

    // Filter transactions
    const filteredTransactions = transactions.filter(transaction => {
        const lowerQuery = searchQuery.toLowerCase();
        return (
            (transaction.userId?.name && transaction.userId.name.toLowerCase().includes(lowerQuery)) ||
            (transaction.userId?.email && transaction.userId.email.toLowerCase().includes(lowerQuery)) ||
            (transaction.fuelType && transaction.fuelType.toLowerCase().includes(lowerQuery)) ||
            (transaction.amount && transaction.amount.toString().includes(lowerQuery))
        );
    });

    // Dynamic calculations
    const selectedCustomer = customers.find(c => c._id === formData.userId);
    let calculatedPoints = formData.amount ? Math.floor(parseFloat(formData.amount) / 100) : 0;
    if (formData.isDoublePoints) calculatedPoints *= 2;

    const discountValue = formData.redeemedPoints ? parseInt(formData.redeemedPoints) : 0;
    const finalPayable = formData.amount ? (parseFloat(formData.amount) - discountValue).toFixed(2) : '0.00';

    return (
        <div className="space-y-8 animate-fade-in">
            <div className="flex justify-between items-center">
                <div>
                    <h2 className="text-3xl font-extrabold text-gray-900 tracking-tight">Transactions</h2>
                    <p className="text-gray-500 mt-1">Manage sales, rewards, and customer activity.</p>
                </div>
                {user.role === 'admin' && (
                    <button
                        onClick={() => setView(view === 'list' ? 'add' : 'list')}
                        className="btn-primary flex items-center gap-2 px-6 py-3 text-sm"
                    >
                        {view === 'list' ? <><Plus size={18} /> New Transaction</> : 'View History'}
                    </button>
                )}
            </div>

            {view === 'add' && user.role === 'admin' ? (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                    {/* Main Form */}
                    <div className="lg:col-span-8">
                        <div className="card border-0 shadow-lg ring-1 ring-black/5">
                            <form onSubmit={handleAddTransaction} className="space-y-8 p-2">
                                {/* Customer Section */}
                                <section>
                                    <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                                        <User className="text-blue-600" size={20} /> Customer Details
                                    </h3>
                                    <div className="relative">
                                        <select
                                            required
                                            className="input-field pl-4 h-14 text-lg bg-gray-50 border-gray-200 focus:bg-white transition-colors"
                                            value={formData.userId}
                                            onChange={(e) => setFormData({ ...formData, userId: e.target.value })}
                                        >
                                            <option value="">Select a customer...</option>
                                            {customers.map(c => (
                                                <option key={c._id} value={c._id}>{c.name} — Points: {c.points}</option>
                                            ))}
                                        </select>
                                    </div>
                                    {selectedCustomer && (
                                        <div className="mt-2 flex gap-4 text-sm text-gray-600 px-1">
                                            <span><span className="font-semibold text-gray-900">Email:</span> {selectedCustomer.email}</span>
                                            <span><span className="font-semibold text-green-600">Balance:</span> {selectedCustomer.points} Pts</span>
                                        </div>
                                    )}
                                </section>

                                <hr className="border-gray-100" />

                                {/* Fuel Section */}
                                <section>
                                    <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                                        <Droplet className="text-blue-600" size={20} /> Fuel & Quantity
                                    </h3>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <div>
                                            <label className="block text-xs font-semibold uppercase text-gray-400 mb-2">Fuel Type</label>
                                            <div className="grid grid-cols-3 gap-3">
                                                {['Petrol', 'Diesel', 'CNG'].map((type) => (
                                                    <button
                                                        key={type}
                                                        type="button"
                                                        onClick={() => setFormData({ ...formData, fuelType: type })}
                                                        className={`relative py-3 rounded-xl border text-sm font-bold transition-all ${formData.fuelType === type
                                                            ? 'border-blue-500 bg-blue-600 text-white shadow-md shadow-blue-200'
                                                            : 'border-gray-200 bg-white hover:border-blue-300 text-gray-600'
                                                            }`}
                                                    >
                                                        {type}
                                                        {prices[type] && (
                                                            <span className={`absolute -top-2 -right-2 text-[10px] px-2 py-0.5 rounded-full ${formData.fuelType === type ? 'bg-white text-blue-600' : 'bg-gray-100 text-gray-500'}`}>
                                                                ₹{prices[type]}
                                                            </span>
                                                        )}
                                                    </button>
                                                ))}
                                            </div>
                                        </div>
                                        <div>
                                            <label className="block text-xs font-semibold uppercase text-gray-400 mb-2">Quantity</label>
                                            <div className="relative">
                                                <input
                                                    type="number" step="0.01" required
                                                    className="input-field h-12 text-lg font-medium"
                                                    value={formData.liters}
                                                    onChange={(e) => setFormData({ ...formData, liters: e.target.value })}
                                                    placeholder="0.00"
                                                />
                                                <span className="absolute right-4 top-3 text-gray-400 font-medium">Liters/Kg</span>
                                            </div>
                                        </div>
                                    </div>
                                </section>

                                <hr className="border-gray-100" />

                                {/* Payment & Rewards Section */}
                                <section>
                                    <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                                        <Gift className="text-purple-600" size={20} /> Rewards & Payment
                                    </h3>

                                    <div className="flex flex-col md:flex-row gap-6 mb-6">
                                        {/* Double Points Toggle */}
                                        <div
                                            onClick={() => setFormData(prev => ({ ...prev, isDoublePoints: !prev.isDoublePoints }))}
                                            className={`flex-1 cursor-pointer border rounded-xl p-4 flex items-center gap-4 transition-all ${formData.isDoublePoints ? 'border-purple-500 bg-purple-50' : 'border-gray-200 hover:border-purple-200'}`}
                                        >
                                            <div className={`w-10 h-10 rounded-full flex items-center justify-center ${formData.isDoublePoints ? 'bg-purple-500 text-white' : 'bg-gray-100 text-gray-400'}`}>
                                                <Zap size={20} fill={formData.isDoublePoints ? "currentColor" : "none"} />
                                            </div>
                                            <div>
                                                <p className={`font-bold ${formData.isDoublePoints ? 'text-purple-700' : 'text-gray-700'}`}>Double Points</p>
                                                <p className="text-xs text-gray-500">Apply 2x multiplier</p>
                                            </div>
                                            <div className={`ml-auto w-6 h-6 rounded-full border-2 flex items-center justify-center ${formData.isDoublePoints ? 'border-purple-500 bg-purple-500' : 'border-gray-300'}`}>
                                                {formData.isDoublePoints && <CheckCircle size={14} className="text-white" />}
                                            </div>
                                        </div>

                                        {/* Redeem Input */}
                                        <div className="flex-1">
                                            <div className="flex justify-between items-center mb-2">
                                                <label className="block text-xs font-semibold uppercase text-gray-400">Redeem Credit</label>
                                                <span className="text-xs font-bold text-green-600 bg-green-50 px-2 py-0.5 rounded-full">
                                                    Available: ₹{approvedBalance}
                                                </span>
                                            </div>
                                            <div className="relative">
                                                <input
                                                    type="number"
                                                    max={approvedBalance}
                                                    className="input-field h-14"
                                                    value={formData.redeemedPoints}
                                                    onChange={(e) => {
                                                        const val = parseInt(e.target.value) || '';
                                                        if (val > approvedBalance) return;
                                                        setFormData({ ...formData, redeemedPoints: val });
                                                    }}
                                                    placeholder="Amount to redeem"
                                                    disabled={!selectedCustomer || approvedBalance <= 0}
                                                />
                                                <div className="absolute right-4 top-4 text-xs font-bold text-gray-400">
                                                    Max: ₹{approvedBalance}
                                                </div>
                                            </div>
                                            <p className="text-[10px] text-gray-400 mt-1">
                                                Only approved redemption requests can be used.
                                            </p>
                                        </div>
                                    </div>

                                    {/* Final Amount Display */}
                                    <div className="bg-gray-900 rounded-2xl p-6 text-white flex justify-between items-center relative overflow-hidden">
                                        <div className="absolute top-0 right-0 w-64 h-64 bg-blue-600 rounded-full filter blur-3xl opacity-10 -mr-16 -mt-16"></div>
                                        <div>
                                            <p className="text-gray-400 text-sm mb-1">Total Payable Amount</p>
                                            <h2 className="text-4xl font-bold">₹ {finalPayable}</h2>
                                            {formData.amount && formData.amount !== finalPayable && (
                                                <p className="text-sm text-gray-400 line-through mt-1">₹ {formData.amount}</p>
                                            )}
                                        </div>
                                        <button type="submit" className="relative z-10 bg-white text-gray-900 px-8 py-3 rounded-xl font-bold hover:bg-blue-50 transition-colors shadow-lg">
                                            Complete
                                        </button>
                                    </div>
                                </section>
                            </form>
                        </div>
                    </div>

                    {/* Summary Card */}
                    <div className="lg:col-span-4 space-y-6">
                        <div className="card bg-white border-none shadow-xl ring-1 ring-black/5 sticky top-6">
                            <h4 className="text-gray-900 font-bold mb-6 flex items-center gap-2">
                                <Star className="text-yellow-500" /> Transaction Summary
                            </h4>

                            <dl className="space-y-4 text-sm">
                                <div className="flex justify-between">
                                    <dt className="text-gray-500">Base Amount</dt>
                                    <dd className="font-semibold text-gray-900">₹ {formData.amount || '0.00'}</dd>
                                </div>
                                <div className="flex justify-between">
                                    <dt className="text-gray-500">Discount (Redeemed)</dt>
                                    <dd className="font-semibold text-green-600">- ₹ {discountValue}</dd>
                                </div>
                                <div className="pt-4 border-t border-gray-100 flex justify-between items-center">
                                    <dt className="font-bold text-gray-900">Points to Earn</dt>
                                    <dd className="flex items-center gap-2">
                                        <span className="text-2xl font-bold text-purple-600">+{calculatedPoints}</span>
                                        {formData.isDoublePoints && (
                                            <span className="bg-purple-100 text-purple-700 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase">2x Applied</span>
                                        )}
                                    </dd>
                                </div>
                            </dl>
                        </div>
                    </div>
                </div>
            ) : (
                <div className="card p-0 overflow-hidden border-0 shadow-lg ring-1 ring-black/5">
                    <TransactionTable
                        transactions={filteredTransactions}
                        showUser={user.role === 'admin'}
                        onEdit={(t) => {
                            setFormData({
                                userId: t.userId._id,
                                fuelType: t.fuelType,
                                liters: t.liters,
                                amount: t.amount,
                                isDoublePoints: t.isDoublePoints || false,
                                redeemedPoints: t.redeemedPoints || '',
                                _id: t._id
                            });
                            setView('add');
                        }}
                        onDelete={async (id) => {
                            if (window.confirm("Delete this transaction? Points will be reversed.")) {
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
        </div>
    );
};

export default Transactions;
