import { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import config from '../config';
import { Megaphone, Plus, Calendar, Trash2, Edit2, X, Tag, Percent } from 'lucide-react';

const Promotions = () => {
    const { user } = useAuth();
    const [promotions, setPromotions] = useState([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        code: '',
        discountType: 'percentage',
        discountValue: '',
        startDate: '',
        endDate: '',
        isActive: true
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchPromotions();
    }, [user.token]);

    const fetchPromotions = async () => {
        try {
            const { data } = await axios.get(`${config.API_URL}/promotions`, {
                headers: { Authorization: `Bearer ${user.token}` }
            });
            setPromotions(data);
            setLoading(false);
        } catch (error) {
            console.error("Error fetching promotions", error);
            setLoading(false);
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this promotion?')) {
            try {
                await axios.delete(`${config.API_URL}/promotions/${id}`, {
                    headers: { Authorization: `Bearer ${user.token}` }
                });
                setPromotions(promotions.filter(p => p._id !== id));
            } catch (error) {
                console.error("Error deleting promotion", error);
            }
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        // Basic Client-side Validation
        if (Number(formData.discountValue) <= 0) {
            alert("Discount value must be greater than 0");
            return;
        }

        try {
            const configHeaders = { headers: { Authorization: `Bearer ${user.token}` } };
            const payload = {
                ...formData,
                discountValue: Number(formData.discountValue) // Ensure number
            };

            if (editingId) {
                const { data } = await axios.put(`${config.API_URL}/promotions/${editingId}`, payload, configHeaders);
                setPromotions(promotions.map(p => p._id === editingId ? data : p));
            } else {
                const { data } = await axios.post(`${config.API_URL}/promotions`, payload, configHeaders);
                setPromotions([data, ...promotions]);
            }
            closeModal();
            alert("Promotion saved successfully!");
        } catch (error) {
            console.error("Error saving promotion", error);
            const errMsg = error.response?.data?.message || error.message || 'Failed to save promotion';
            alert(`Error: ${errMsg}`);
        }
    };

    const openModal = (promo = null) => {
        if (promo) {
            setEditingId(promo._id);
            setFormData({
                title: promo.title,
                description: promo.description,
                code: promo.code,
                discountType: promo.discountType,
                discountValue: promo.discountValue,
                startDate: promo.startDate.split('T')[0],
                endDate: promo.endDate.split('T')[0],
                isActive: promo.isActive
            });
        } else {
            setEditingId(null);
            setFormData({
                title: '',
                description: '',
                code: '',
                discountType: 'percentage', // percentage or fixed
                discountValue: '',
                startDate: '',
                endDate: '',
                isActive: true
            });
        }
        setIsModalOpen(true);
    };

    const closeModal = () => {
        setIsModalOpen(false);
        setEditingId(null);
    };

    if (loading) return <div>Loading...</div>;

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h2 className="text-2xl font-bold text-gray-900">Promotions</h2>
                    <p className="text-gray-500 text-sm">Manage marketing campaigns and offers</p>
                </div>
                <button
                    onClick={() => openModal()}
                    className="btn-primary flex items-center gap-2"
                >
                    <Plus size={18} /> Create Promotion
                </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {promotions.map((promo) => (
                    <div key={promo._id} className="card relative group hover:shadow-lg transition-all">
                        <div className={`absolute top-4 right-4 px-2 py-1 rounded text-xs font-bold ${promo.isActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>
                            {promo.isActive ? 'Active' : 'Inactive'}
                        </div>
                        <div className="flex items-start gap-4 mb-4">
                            <div className="p-3 bg-blue-50 text-blue-600 rounded-lg">
                                <Megaphone size={24} />
                            </div>
                            <div>
                                <h3 className="font-bold text-gray-900">{promo.title}</h3>
                                <p className="text-xs font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded mt-1 w-fit">{promo.code}</p>
                            </div>
                        </div>

                        <p className="text-gray-600 text-sm mb-4 min-h-[40px]">{promo.description}</p>

                        <div className="flex items-center gap-2 mb-4 text-sm font-semibold text-gray-700">
                            {promo.discountType === 'percentage' ? <Percent size={16} /> : <Tag size={16} />}
                            <span>{promo.discountValue}{promo.discountType === 'percentage' ? '% Off' : ' INR Off'}</span>
                        </div>

                        <div className="flex items-center text-xs text-gray-500 gap-1 mb-4">
                            <Calendar size={14} />
                            <span>{new Date(promo.startDate).toLocaleDateString()} - {new Date(promo.endDate).toLocaleDateString()}</span>
                        </div>

                        <div className="border-t border-gray-100 pt-4 flex justify-between items-center">
                            <button
                                onClick={() => openModal(promo)}
                                className="text-sm font-medium text-gray-600 hover:text-blue-600 flex items-center gap-1"
                            >
                                <Edit2 size={14} /> Edit
                            </button>
                            <button
                                onClick={() => handleDelete(promo._id)}
                                className="text-gray-400 hover:text-red-500"
                            >
                                <Trash2 size={18} />
                            </button>
                        </div>
                    </div>
                ))}

                {promotions.length === 0 && (
                    <div className="col-span-full py-12 text-center text-gray-500 bg-gray-50 rounded-xl border border-dashed border-gray-300">
                        <Megaphone className="w-12 h-12 mx-auto text-gray-300 mb-2" />
                        <p>No promotions created yet.</p>
                    </div>
                )}
            </div>

            {/* Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
                    <div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden">
                        <div className="p-4 border-b border-gray-100 flex justify-between items-center bg-gray-50">
                            <h3 className="font-bold text-gray-900">{editingId ? 'Edit Promotion' : 'New Promotion'}</h3>
                            <button onClick={closeModal} className="text-gray-500 hover:text-gray-700">
                                <X size={20} />
                            </button>
                        </div>
                        <form onSubmit={handleSubmit} className="p-6 space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
                                <input type="text" required className="input-field" value={formData.title} onChange={e => setFormData({ ...formData, title: e.target.value })} placeholder="e.g. Summer Sale" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                                <textarea required rows="2" className="input-field" value={formData.description} onChange={e => setFormData({ ...formData, description: e.target.value })} placeholder="Details about the offer..." />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Promo Code</label>
                                    <input type="text" required className="input-field uppercase font-bold" value={formData.code} onChange={e => setFormData({ ...formData, code: e.target.value.toUpperCase() })} placeholder="SUMMER25" />
                                </div>
                                <div className="flex items-center mt-6">
                                    <label className="flex items-center cursor-pointer">
                                        <input type="checkbox" className="w-5 h-5 text-blue-600 rounded border-gray-300 focus:ring-blue-500" checked={formData.isActive} onChange={e => setFormData({ ...formData, isActive: e.target.checked })} />
                                        <span className="ml-2 text-sm text-gray-700 font-medium">Active Status</span>
                                    </label>
                                </div>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Discount Type</label>
                                    <select className="input-field" value={formData.discountType} onChange={e => setFormData({ ...formData, discountType: e.target.value })}>
                                        <option value="percentage">Percentage (%)</option>
                                        <option value="fixed">Fixed Amount (₹)</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Value</label>
                                    <input type="number" required className="input-field" value={formData.discountValue} onChange={e => setFormData({ ...formData, discountValue: e.target.value })} placeholder="10" />
                                </div>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Start Date</label>
                                    <input type="date" required className="input-field" value={formData.startDate} onChange={e => setFormData({ ...formData, startDate: e.target.value })} />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">End Date</label>
                                    <input type="date" required className="input-field" value={formData.endDate} onChange={e => setFormData({ ...formData, endDate: e.target.value })} />
                                </div>
                            </div>

                            <div className="pt-4 flex gap-3">
                                <button type="button" onClick={closeModal} className="flex-1 py-2.5 border border-gray-200 rounded-xl font-medium text-gray-600 hover:bg-gray-50">Cancel</button>
                                <button type="submit" className="flex-1 btn-primary py-2.5 shadow-lg shadow-blue-500/30">Save Promotion</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Promotions;
