import { useState, useEffect } from 'react';
import { Star } from 'lucide-react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import config from '../config';
import { useAuth } from '../context/AuthContext';
import { formatDistanceToNow } from 'date-fns';

const UserFeedback = () => {
    const { user } = useAuth();
    const [recentFeedback, setRecentFeedback] = useState(null);
    const [averageRating, setAverageRating] = useState(0);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchFeedback = async () => {
            try {
                const configHeaders = { headers: { Authorization: `Bearer ${user.token}` } };
                const { data } = await axios.get(`${config.API_URL}/feedback`, configHeaders);

                if (data.length > 0) {
                    setRecentFeedback(data[0]); // Most recent is first due to backend sort

                    const totalRating = data.reduce((acc, curr) => acc + curr.rating, 0);
                    setAverageRating((totalRating / data.length).toFixed(1));
                }
                setLoading(false);
            } catch (error) {
                console.error("Error fetching feedback", error);
                setLoading(false);
            }
        };

        if (user && user.token) {
            fetchFeedback();
        }
    }, [user]);

    if (loading) return <div className="card animate-pulse h-48"></div>;

    return (
        <div className="card h-full flex flex-col justify-between">
            <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-bold text-gray-900">User Feedback</h3>
                {averageRating > 0 && (
                    <span className="bg-yellow-100 text-yellow-700 px-2 py-1 rounded text-xs font-bold flex items-center gap-1">
                        {averageRating}/5 <Star size={10} fill="currentColor" />
                    </span>
                )}
            </div>

            {recentFeedback ? (
                <div className="flex gap-4">
                    <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold shrink-0 uppercase">
                        {recentFeedback.user?.name?.substring(0, 2) || 'U'}
                    </div>
                    <div className="flex-1 min-w-0">
                        <div className="flex justify-between items-start">
                            <h4 className="font-bold text-gray-900 text-sm truncate">{recentFeedback.user?.name || 'Anonymous'}</h4>
                            <span className="text-xs text-gray-400 shrink-0 ml-2">
                                {formatDistanceToNow(new Date(recentFeedback.createdAt), { addSuffix: true })}
                            </span>
                        </div>
                        <div className="flex text-yellow-400 my-1">
                            {[1, 2, 3, 4, 5].map(i => (
                                <Star
                                    key={i}
                                    size={12}
                                    fill={i <= recentFeedback.rating ? "currentColor" : "none"}
                                    className={i <= recentFeedback.rating ? "text-yellow-400" : "text-gray-300"}
                                />
                            ))}
                        </div>
                        <p className="text-sm text-gray-500 line-clamp-2 break-words">
                            "{recentFeedback.comment}"
                        </p>
                    </div>
                </div>
            ) : (
                <div className="text-center py-4 text-gray-500 text-sm">
                    No feedback received yet.
                </div>
            )}

            <div className="mt-4 text-center">
                <Link to="/admin/feedback" className="text-sm text-blue-600 font-medium hover:text-blue-800">View All Feedback →</Link>
            </div>
        </div>
    );
};

export default UserFeedback;
