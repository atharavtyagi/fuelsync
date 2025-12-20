import { Trophy } from 'lucide-react';
import { Link } from 'react-router-dom';

const TierCard = ({ points, to }) => {
    const Content = () => (
        <div className="bg-gradient-to-br from-blue-600 to-indigo-700 rounded-2xl p-6 text-white shadow-xl h-full flex flex-col justify-between relative overflow-hidden transition-transform hover:scale-[1.02] cursor-pointer">
            {/* Background design accents */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-white opacity-10 rounded-full blur-2xl transform translate-x-10 -translate-y-10"></div>

            <div className="flex justify-between items-start z-10">
                <div>
                    <p className="flex items-center text-blue-100 text-sm mb-1">
                        <span className="w-2 h-2 rounded-full bg-blue-300 mr-2"></span> Current Tier
                    </p>
                    <h2 className="text-4xl font-bold">Gold</h2>
                </div>
                <div className="p-3 bg-white/20 rounded-xl backdrop-blur-sm">
                    <Trophy className="w-8 h-8 text-yellow-300" />
                </div>
            </div>

            <div className="mt-8 z-10">
                <div className="flex justify-between text-sm mb-2 opacity-90">
                    <span>Gold</span>
                    <span>Platinum</span>
                </div>
                <div className="w-full bg-black/20 rounded-full h-2 mb-2">
                    <div className="bg-white rounded-full h-2 shadow-[0_0_10px_rgba(255,255,255,0.5)]" style={{ width: '65%' }}></div>
                </div>
                <div className="flex justify-between text-xs text-blue-100">
                    <span>{points} pts</span>
                    <span>150 pts to go</span>
                </div>
            </div>
        </div>
    );

    if (to) {
        return <Link to={to} className="block h-full"><Content /></Link>;
    }

    return <Content />;
};

export default TierCard;
