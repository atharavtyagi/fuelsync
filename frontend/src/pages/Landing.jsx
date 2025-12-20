import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Fuel, MapPin, Award, TrendingUp, ArrowRight, ShieldCheck, Star } from 'lucide-react';
import imgs from '../pp.jpg'

const Landing = () => {
    const { user } = useAuth();
    const navigate = useNavigate();

    const handleGetStarted = () => {
        if (user) {
            navigate(user.role === 'admin' ? '/admin/dashboard' : '/customer/dashboard');
        } else {
            navigate('/register');
        }
    };

    return (
        <div className="min-h-screen bg-white">
            {/* Navigation */}
            <nav className="fixed w-full z-50 bg-white/80 backdrop-blur-md border-b border-gray-100">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between items-center h-16">
                        <div className="flex items-center">
                            <div className="p-2 bg-indigo-600 rounded-lg mr-2">
                                <Fuel className="h-6 w-6 text-white" />
                            </div>
                            <span className="text-xl font-bold text-gray-900 tracking-tight">FuelSync</span>
                        </div>
                        <div className="flex items-center space-x-4">
                            {user ? (
                                <Link
                                    to={user.role === 'admin' ? '/admin/dashboard' : '/customer/dashboard'}
                                    className="text-sm font-medium text-gray-700 hover:text-indigo-600 transition-colors"
                                >
                                    Dashboard
                                </Link>
                            ) : (
                                <>
                                    <Link to="/login" className="text-sm font-medium text-gray-700 hover:text-indigo-600 transition-colors">
                                        Sign In
                                    </Link>
                                    <Link
                                        to="/register"
                                        className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-full text-white bg-indigo-600 hover:bg-indigo-700 shadow-lg shadow-indigo-500/30 transition-all hover:-translate-y-0.5"
                                    >
                                        Get Started
                                    </Link>
                                </>
                            )}
                        </div>
                    </div>
                </div>
            </nav>

            {/* Hero Section */}
            <div className="relative pt-32 pb-20 sm:pt-40 sm:pb-24 overflow-hidden">
                <div className="absolute top-0 left-1/2 w-full -translate-x-1/2 h-full z-0 pointer-events-none">
                    <div className="relative w-full h-full">
                        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-purple-200 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob"></div>
                        <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-indigo-200 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob animation-delay-2000"></div>
                    </div>
                </div>

                <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
                    <h1 className="text-5xl md:text-7xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-gray-900 to-gray-600 mb-8 tracking-tight leading-auto">
                        Fueling Your Journey <br />
                        <span className="text-indigo-600">Rewarding Your Loyalty</span>
                    </h1>
                    <p className="mt-4 max-w-2xl mx-auto text-xl text-gray-500 mb-10">
                        The all-in-one platform to track fuel consumption, find the best stations, and earn rewards with every refill. Smart adjustments for your daily drive.
                    </p>
                    <div className="flex justify-center gap-4">
                        <button
                            onClick={handleGetStarted}
                            className="inline-flex items-center px-8 py-4 border border-transparent text-lg font-bold rounded-2xl text-white bg-indigo-600 hover:bg-indigo-700 shadow-xl shadow-indigo-500/30 transition-all hover:-translate-y-1"
                        >
                            Start Saving Now <ArrowRight className="ml-2 h-5 w-5" />
                        </button>
                    </div>

                    {/* Dashboard Preview Mockup */}
                    <div className="mt-20 relative mx-auto max-w-5xl">
                        <div className="rounded-2xl #bg-gray-900 p-2 shadow-2xl ring-1 ring-gray-900/10">
                            <div className="rounded-xl overflow-hidden bg-gray-800 aspect-[16/9] relative border border-gray-700">
                                {/* Abstract Dashboard Representation */}
                                {/* <div className="text-gray-500 text-lg font-medium flex flex-col items-center"> */}
                                {/* <TrendingUp className="w-16 h-16 mb-4 text-indigo-500 opacity-80" />
                                    <span>Interactive Dashboard Preview</span> */}
                                {/* </div> */}
                                <img
                                    src={imgs}  // change path
                                    alt="Dashboard Preview"
                                    className="absolute inset-0 w-full h-full object-cover"
                                />
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Features Section */}
            <div className="py-24 bg-gray-50">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center mb-16">
                        <h2 className="text-base font-semibold text-indigo-600 tracking-wide uppercase">Unlike Any Other</h2>
                        <p className="mt-2 text-3xl leading-8 font-extrabold tracking-tight text-gray-900 sm:text-4xl">
                            Everything you need to manage fuel
                        </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
                        {[
                            {
                                icon: <TrendingUp className="h-8 w-8 text-white" />,
                                title: "Smart Tracking",
                                description: "Monitor your fuel consumption and spending in real-time with detailed analytics and charts.",
                                color: "bg-blue-500"
                            },
                            {
                                icon: <Award className="h-8 w-8 text-white" />,
                                title: "Rewards Program",
                                description: "Earn points for every liter you buy. Redeem them for discounts, car washes, and more.",
                                color: "bg-purple-500"
                            },
                            {
                                icon: <MapPin className="h-8 w-8 text-white" />,
                                title: "Station Locator",
                                description: "Find the nearest partner stations with the best prices and amenities.",
                                color: "bg-pink-500"
                            }
                        ].map((feature, index) => (
                            <div key={index} className="relative group p-8 bg-white rounded-3xl border border-gray-100 shadow-lg hover:shadow-2xl transition-all duration-300 hover:-translate-y-1">
                                <div className={`absolute top-0 right-0 -mt-4 -mr-4 w-24 h-24 ${feature.color} opacity-10 rounded-full blur-2xl group-hover:opacity-20 transition-opacity`}></div>
                                <div className={`inline-flex items-center justify-center p-3 ${feature.color} rounded-2xl shadow-lg mb-6`}>
                                    {feature.icon}
                                </div>
                                <h3 className="text-xl font-bold text-gray-900 mb-3">{feature.title}</h3>
                                <p className="text-gray-500 leading-relaxed">
                                    {feature.description}
                                </p>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Social Proof */}
            <div className="py-20 bg-white border-t border-gray-100">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
                    <h2 className="text-2xl font-bold text-gray-900 mb-12">Trusted by 100+ Smart Drivers</h2>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        {[1, 2, 3].map((i) => (
                            <div key={i} className="bg-gray-50 p-6 rounded-2xl">
                                <div className="flex items-center mb-4 text-yellow-400">
                                    {[...Array(5)].map((_, j) => <Star key={j} className="w-5 h-5 fill-current" />)}
                                </div>
                                <p className="text-gray-600 mb-4 text-left">"FuelSync completely changed how I track expenses. The rewards are just an amazing bonus!"</p>
                                <div className="flex items-center">
                                    <div className="w-10 h-10 bg-indigo-200 rounded-full mr-3"></div>
                                    <div className="text-left">
                                        <p className="font-bold text-gray-900 text-sm">Rishab</p>
                                        <p className="text-xs text-gray-500">Member since 2025</p>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* CTA Footer */}
            <div className="#bg-gray-900 py-16">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
                    <h2 className="text-3xl font-extrabold text-white sm:text-4xl mb-6">
                        Ready to start your engine?
                    </h2>
                    <p className="text-lg text-gray-400 mb-10 max-w-2xl mx-auto">
                        Join today and get 500 bonus points on your first refill. No credit card required.
                    </p>
                    <button
                        onClick={handleGetStarted}
                        className="inline-flex items-center px-8 py-3 border border-transparent text-base font-bold rounded-xl text-indigo-700 bg-white hover:bg-gray-50 transition-colors"
                    >
                        Create Free Account
                    </button>
                    <p className="mt-8 text-sm text-gray-500">
                        &copy; {new Date().getFullYear()} FuelSync. All rights reserved.
                    </p>
                </div>
            </div>
        </div>
    );
};

export default Landing;
