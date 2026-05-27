import { Trophy, Shield, Star, Crown } from 'lucide-react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

// Tier config — fully dynamic based on actual points
const TIERS = [
    { name: 'Bronze',   min: 0,    max: 499,  next: 'Silver',   nextAt: 500,  icon: Star,   color: '#f97316', from: '#7c2d12', to: '#b45309', glow: '#f97316' },
    { name: 'Silver',   min: 500,  max: 999,  next: 'Gold',     nextAt: 1000, icon: Shield, color: '#e2e8f0', from: '#475569', to: '#1e293b', glow: '#94a3b8' },
    { name: 'Gold',     min: 1000, max: 1999, next: 'Platinum', nextAt: 2000, icon: Trophy, color: '#fbbf24', from: '#b45309', to: '#78350f', glow: '#f59e0b' },
    { name: 'Platinum', min: 2000, max: Infinity, next: null,   nextAt: null, icon: Crown,  color: '#c084fc', from: '#4c1d95', to: '#1e1b4b', glow: '#a855f7' },
];

const getTier = (points) => TIERS.find(t => points >= t.min && points <= t.max) || TIERS[0];

const TierCard = ({ points = 0, to, themeColor }) => {
    const tier = getTier(points);
    const Icon = tier.icon;
    const pct  = tier.nextAt
        ? Math.min(100, ((points - tier.min) / (tier.nextAt - tier.min)) * 100)
        : 100;
    const ptsToGo = tier.nextAt ? tier.nextAt - points : 0;

    const Content = () => (
        <div className="relative rounded-2xl p-6 text-white overflow-hidden h-full flex flex-col justify-between"
            style={{ background: `linear-gradient(135deg, ${tier.from} 0%, ${tier.to} 100%)` }}>
            {/* Glow blob */}
            <div className="absolute -top-8 -right-8 w-40 h-40 rounded-full blur-3xl opacity-25"
                style={{ backgroundColor: tier.glow }} />
            <div className="absolute bottom-0 left-0 w-32 h-32 rounded-full blur-2xl opacity-10"
                style={{ backgroundColor: tier.color }} />

            {/* Grid pattern */}
            <div className="absolute inset-0 opacity-5"
                style={{ backgroundImage: `linear-gradient(${tier.color} 1px, transparent 1px), linear-gradient(90deg, ${tier.color} 1px, transparent 1px)`, backgroundSize: '20px 20px' }} />

            {/* Top row */}
            <div className="relative flex items-start justify-between z-10">
                <div>
                    <p className="text-xs font-medium opacity-75 flex items-center gap-1.5 mb-1">
                        <span className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ backgroundColor: tier.color }} />
                        Current Tier
                    </p>
                    <h2 className="text-4xl font-extrabold tracking-tight">{tier.name}</h2>
                </div>
                <div className="p-2.5 rounded-2xl backdrop-blur-sm border border-white/10"
                    style={{ backgroundColor: 'rgba(255,255,255,0.12)' }}>
                    <Icon className="w-7 h-7" style={{ color: tier.color }} />
                </div>
            </div>

            {/* Points big number */}
            <div className="relative z-10 mt-4">
                <p className="text-4xl font-extrabold">{points.toLocaleString('en-IN')}</p>
                <p className="text-sm opacity-60 mt-0.5">loyalty points</p>
            </div>

            {/* Progress to next tier */}
            <div className="relative z-10 mt-5">
                {tier.next ? (
                    <>
                        <div className="flex justify-between text-xs opacity-75 mb-1.5">
                            <span>{tier.name}</span>
                            <span>{tier.next}</span>
                        </div>
                        <div className="w-full bg-black/25 rounded-full h-2 mb-1.5">
                            <motion.div className="h-2 rounded-full shadow-lg"
                                initial={{ width: 0 }}
                                animate={{ width: `${pct}%` }}
                                transition={{ duration: 1, delay: 0.3 }}
                                style={{ backgroundColor: tier.color, boxShadow: `0 0 8px ${tier.glow}` }} />
                        </div>
                        <div className="flex justify-between text-xs">
                            <span className="opacity-60">{points.toLocaleString('en-IN')} pts</span>
                            <span className="font-semibold" style={{ color: tier.color }}>
                                {ptsToGo.toLocaleString('en-IN')} pts to {tier.next}
                            </span>
                        </div>
                    </>
                ) : (
                    <div className="text-center py-2">
                        <p className="text-sm font-bold" style={{ color: tier.color }}>🏆 Maximum Tier Reached!</p>
                        <p className="text-xs opacity-60 mt-0.5">You're at the top of the loyalty ladder</p>
                    </div>
                )}
            </div>
        </div>
    );

    return to
        ? <Link to={to} className="block h-full hover:scale-[1.01] transition-transform"><Content /></Link>
        : <div className="h-full"><Content /></div>;
};

export default TierCard;
