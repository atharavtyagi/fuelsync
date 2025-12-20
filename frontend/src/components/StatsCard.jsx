import clsx from 'clsx';
import { ArrowUpRight, ArrowDownRight, Minus } from 'lucide-react';
import { Link } from 'react-router-dom';

const StatsCard = ({ title, value, icon: Icon, color, trend, trendValue, to }) => {
    const isPositive = trend === 'up';
    const isNegative = trend === 'down';

    const Content = () => (
        <div className="card flex items-start justify-between h-full hover:shadow-md transition-shadow cursor-pointer">
            <div>
                <div className={clsx("p-3 rounded-lg w-fit mb-4", color)}>
                    <Icon className="w-6 h-6" />
                </div>
                <p className="text-sm font-medium text-gray-500 mb-1">{title}</p>
                <h3 className="text-2xl font-bold text-gray-900">{value}</h3>
            </div>

            {trend && (
                <div className={clsx(
                    "flex items-center px-2 py-1 rounded-full text-xs font-medium",
                    isPositive ? "bg-green-100 text-green-700" : isNegative ? "bg-red-100 text-red-700" : "bg-gray-100 text-gray-600"
                )}>
                    {isPositive ? <ArrowUpRight className="w-3 h-3 mr-1" /> : isNegative ? <ArrowDownRight className="w-3 h-3 mr-1" /> : <Minus className="w-3 h-3 mr-1" />}
                    {trendValue}
                </div>
            )}
        </div>
    );

    if (to) {
        return <Link to={to} className="block h-full"><Content /></Link>;
    }

    return <Content />;
};

export default StatsCard;
