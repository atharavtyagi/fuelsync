import { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { useSearch } from '../context/SearchContext';
import config from '../config';
import { User, Search, Filter, X, Smartphone, Mail, Calendar, Award, Trash2 } from 'lucide-react';

const Customers = () => {
    const { user } = useAuth();
    const { searchQuery } = useSearch();
    const [customers, setCustomers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filterMinPoints, setFilterMinPoints] = useState(0);
    const [isFilterOpen, setIsFilterOpen] = useState(false);
    const [selectedCustomer, setSelectedCustomer] = useState(null);

    useEffect(() => {
        const fetchCustomers = async () => {
            try {
                const configHeaders = { headers: { Authorization: `Bearer ${user.token}` } };
                const { data } = await axios.get(`${config.API_URL}/admin/customers`, configHeaders);
                setCustomers(data);
                setLoading(false);
            } catch (error) {
                console.error("Error fetching customers", error);
                setLoading(false);
            }
        };

        fetchCustomers();
    }, [user.token]);

    const filteredCustomers = customers.filter(customer => {
        const matchesSearch =
            customer.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            customer.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
            (customer.phone && customer.phone.includes(searchQuery));

        const matchesPoints = customer.points >= filterMinPoints;

        return matchesSearch && matchesPoints;
    });

    if (loading) return <div>Loading...</div>;

    return (
        <div className="space-y-6 relative">
            <div className="flex justify-between items-center">
                <div>
                    <h2 className="text-2xl font-bold text-gray-900">Customers</h2>
                    <p className="text-gray-500 text-sm">Manage registered users and loyalty points</p>
                </div>
                <div className="flex gap-2 relative">
                    <button
                        onClick={() => setIsFilterOpen(!isFilterOpen)}
                        className={`btn-primary flex items-center gap-2 border border-gray-200 hover:bg-gray-50 hover:text-gray-800 ${isFilterOpen ? 'bg-blue-50 text-blue-600 border-blue-200' : 'bg-white text-gray-600'}`}
                    >
                        <Filter size={16} /> Filter {filterMinPoints > 0 && `(> ${filterMinPoints} pts)`}
                    </button>

                    {/* Filter Dropdown */}
                    {isFilterOpen && (
                        <div className="absolute right-0 top-full mt-2 w-48 bg-white rounded-xl shadow-xl border border-gray-100 p-2 z-10 animate-fade-in origin-top-right">
                            <p className="px-3 py-2 text-xs font-bold text-gray-400 uppercase">Filter by Points</p>
                            {[0, 100, 500, 1000].map(points => (
                                <button
                                    key={points}
                                    onClick={() => { setFilterMinPoints(points); setIsFilterOpen(false); }}
                                    className={`w-full text-left px-3 py-2 rounded-lg text-sm ${filterMinPoints === points ? 'bg-blue-50 text-blue-700 font-medium' : 'text-gray-600 hover:bg-gray-50'}`}
                                >
                                    {points === 0 ? 'All Customers' : `More than ${points} pts`}
                                </button>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            <div className="card overflow-hidden p-0">
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Customer</th>
                            <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Contact</th>
                            <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Loyalty Points</th>
                            <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Joined Date</th>
                            <th className="px-6 py-4 text-right text-xs font-semibold text-gray-500 uppercase tracking-wider">Action</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                        {filteredCustomers.length > 0 ? (
                            filteredCustomers.map((customer) => (
                                <tr key={customer._id} className="hover:bg-gray-50 transition-colors">
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="flex items-center">
                                            <div className="flex-shrink-0 h-10 w-10 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 font-bold">
                                                {customer.name.charAt(0).toUpperCase()}
                                            </div>
                                            <div className="ml-4">
                                                <div className="text-sm font-semibold text-gray-900">{customer.name}</div>
                                                <div className="text-xs text-gray-500">{customer.role}</div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                                        {customer.email}<br />
                                        <span className="text-xs text-gray-400">{customer.phone || 'No phone'}</span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <span className="px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full bg-blue-50 text-blue-700">
                                            {customer.points} Pts
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                        {new Date(customer.createdAt).toLocaleDateString()}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                        <button
                                            onClick={() => setSelectedCustomer(customer)}
                                            className="text-blue-600 hover:text-blue-900 font-medium"
                                        >
                                            View
                                        </button>
                                        <button
                                            onClick={async (e) => {
                                                e.stopPropagation();
                                                if (window.confirm('Are you sure you want to delete this customer?')) {
                                                    try {
                                                        await axios.delete(`${config.API_URL}/users/${customer._id}`, {
                                                            headers: { Authorization: `Bearer ${user.token}` }
                                                        });
                                                        setCustomers(customers.filter(c => c._id !== customer._id));
                                                    } catch (error) {
                                                        console.error('Error deleting customer:', error);
                                                        alert('Failed to delete customer.');
                                                    }
                                                }
                                            }}
                                            className="ml-4 text-red-500 hover:text-red-700 font-medium"
                                            title="Delete Customer"
                                        >
                                            <Trash2 size={18} />
                                        </button>
                                    </td>
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan="5" className="px-6 py-10 text-center text-gray-500">
                                    No customers found matching your search.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            {/* Customer Details Modal */}
            {selectedCustomer && (
                <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-sm animate-fade-in">
                    <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl overflow-hidden">
                        <div className="relative bg-gradient-to-r from-blue-600 to-indigo-700 p-6 text-white text-center">
                            <button
                                onClick={() => setSelectedCustomer(null)}
                                className="absolute top-4 right-4 text-white/80 hover:text-white"
                            >
                                <X size={20} />
                            </button>
                            <div className="w-20 h-20 bg-white text-blue-600 rounded-full flex items-center justify-center text-3xl font-bold mx-auto mb-3 shadow-lg">
                                {selectedCustomer.name.charAt(0).toUpperCase()}
                            </div>
                            <h3 className="text-xl font-bold">{selectedCustomer.name}</h3>
                            <p className="text-blue-100 text-sm capitalize">{selectedCustomer.role}</p>
                        </div>

                        <div className="p-6 space-y-4">
                            <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                                <Mail className="text-gray-400" size={20} />
                                <div>
                                    <p className="text-xs text-gray-500">Email Address</p>
                                    <p className="font-medium text-gray-900 text-sm">{selectedCustomer.email}</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                                <Smartphone className="text-gray-400" size={20} />
                                <div>
                                    <p className="text-xs text-gray-500">Phone Number</p>
                                    <p className="font-medium text-gray-900 text-sm">{selectedCustomer.phone || 'Not provided'}</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                                <Award className="text-gray-400" size={20} />
                                <div>
                                    <p className="text-xs text-gray-500">Loyalty Status</p>
                                    <p className="font-medium text-gray-900 text-sm">{selectedCustomer.points} Points</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                                <Calendar className="text-gray-400" size={20} />
                                <div>
                                    <p className="text-xs text-gray-500">Joined On</p>
                                    <p className="font-medium text-gray-900 text-sm">{new Date(selectedCustomer.createdAt).toLocaleDateString()}</p>
                                </div>
                            </div>
                        </div>

                        <div className="p-4 border-t bg-gray-50 flex justify-between">
                            <button
                                onClick={async () => {
                                    if (window.confirm('Are you sure you want to delete this customer? This action cannot be undone.')) {
                                        try {
                                            await axios.delete(`${config.API_URL}/users/${selectedCustomer._id}`, {
                                                headers: { Authorization: `Bearer ${user.token}` }
                                            });
                                            setCustomers(customers.filter(c => c._id !== selectedCustomer._id));
                                            setSelectedCustomer(null);
                                        } catch (error) {
                                            console.error('Error deleting customer:', error);
                                            alert('Failed to delete customer.');
                                        }
                                    }
                                }}
                                className="px-4 py-2 bg-red-100 text-red-600 font-bold rounded-lg hover:bg-red-200 transition"
                            >
                                Delete Customer
                            </button>
                            <button
                                onClick={() => setSelectedCustomer(null)}
                                className="px-4 py-2 bg-gray-200 text-gray-700 font-bold rounded-lg hover:bg-gray-300 transition"
                            >
                                Close
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Customers;
