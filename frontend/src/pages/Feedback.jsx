import { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import config from '../config';
import { Star, User, MessageSquare, Trash2 } from 'lucide-react';

const Feedback = () => {
    const { user } = useAuth();
    const [feedbacks, setFeedbacks] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchFeedback();
    }, [user.token]);

    const fetchFeedback = async () => {
        try {
            const { data } = await axios.get(`${config.API_URL}/feedback`, {
                headers: { Authorization: `Bearer ${user.token}` }
            });
            setFeedbacks(data);
            setLoading(false);
        } catch (error) {
            console.error("Error fetching feedback", error);
            setLoading(false);
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this feedback?')) {
            try {
                await axios.delete(`${config.API_URL}/feedback/${id}`, {
                    headers: { Authorization: `Bearer ${user.token}` }
                });
                setFeedbacks(feedbacks.filter(item => item._id !== id));
            } catch (error) {
                console.error("Error deleting feedback", error);
            }
        }
    };

    if (loading) return <div>Loading...</div>;

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h2 className="text-2xl font-bold text-gray-900">User Feedback</h2>
                    <p className="text-gray-500 text-sm">What customers are saying about us</p>
                </div>
            </div>

            <div className="grid grid-cols-1 gap-4">
                {feedbacks.map((item) => (
                    <div key={item._id} className="card flex flex-col md:flex-row gap-6 items-start">
                        <div className="flex items-center gap-4 min-w-[200px]">
                            <div className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center text-gray-500">
                                <User size={24} />
                            </div>
                            <div>
                                <h4 className="font-bold text-gray-900">{item.user?.name || 'Anonymous'}</h4>
                                <p className="text-xs text-gray-500">{new Date(item.createdAt).toLocaleDateString()}</p>
                            </div>
                        </div>

                        <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                                <div className="flex text-yellow-400">
                                    {[...Array(5)].map((_, i) => (
                                        <Star key={i} size={16} fill={i < item.rating ? "currentColor" : "none"} stroke="currentColor" className={i < item.rating ? "" : "text-gray-300"} />
                                    ))}
                                </div>
                                <span className="px-2 py-0.5 bg-blue-50 text-blue-700 text-xs rounded-full font-medium">{item.category}</span>
                            </div>
                            <p className="text-gray-700">{item.comment}</p>
                        </div>

                        <div className="flex items-center">
                            <button
                                onClick={() => handleDelete(item._id)}
                                className="p-2 hover:bg-gray-100 rounded-lg text-gray-400 hover:text-red-600 transition"
                            >
                                <Trash2 size={20} />
                            </button>
                        </div>
                    </div>
                ))}
                {feedbacks.length === 0 && (
                    <div className="text-center py-10 text-gray-500">No feedback received yet.</div>
                )}
            </div>
        </div>
    );
};

export default Feedback;
