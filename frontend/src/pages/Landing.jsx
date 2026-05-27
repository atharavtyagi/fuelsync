import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, useInView, AnimatePresence } from 'framer-motion';
import {
  Fuel, Building2, Gift, BarChart3, TrendingUp, Tag, Shield, Star,
  ChevronDown, ChevronUp, ArrowRight, Play, CheckCircle2, X,
  Twitter, Linkedin, Github, Mail, Zap, Users, IndianRupee,
  Menu, Phone, MapPin, Send, ExternalLink, Clock, Lock, HeartHandshake,
} from 'lucide-react';

// ── Smooth scroll helper ──────────────────────────────────────
const scrollTo = (id) => {
  const el = document.getElementById(id);
  if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
};

// ── Animated Counter ──────────────────────────────────────────
function useCounter(end, duration = 2000) {
  const [count, setCount] = useState(0);
  const ref = useRef(null);
  const inView = useInView(ref, { once: true });
  useEffect(() => {
    if (!inView) return;
    let start = 0;
    const step = end / (duration / 16);
    const timer = setInterval(() => {
      start += step;
      if (start >= end) { setCount(end); clearInterval(timer); }
      else setCount(Math.floor(start));
    }, 16);
    return () => clearInterval(timer);
  }, [inView, end, duration]);
  return { count, ref };
}

// ── Animation variants ────────────────────────────────────────
const fadeUp = {
  hidden: { opacity: 0, y: 40 },
  visible: (i = 0) => ({ opacity: 1, y: 0, transition: { duration: 0.6, delay: i * 0.1, ease: 'easeOut' } }),
};
const scaleIn = {
  hidden: { opacity: 0, scale: 0.88 },
  visible: (i = 0) => ({ opacity: 1, scale: 1, transition: { duration: 0.5, delay: i * 0.1, ease: 'easeOut' } }),
};

// ═══════════════════════════════════════════════════════════════
//  NAVBAR
// ═══════════════════════════════════════════════════════════════
function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const h = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', h);
    return () => window.removeEventListener('scroll', h);
  }, []);

  const navLinks = [
    { label: 'Features', id: 'features' },
    { label: 'Pricing', id: 'pricing' },
    { label: 'How It Works', id: 'how-it-works' },
    { label: 'About', id: 'about' },
    { label: 'Contact', id: 'contact' },
  ];

  return (
    <motion.header
      initial={{ y: -80, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.6, ease: 'easeOut' }}
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${scrolled ? 'bg-slate-900/90 backdrop-blur-xl border-b border-white/10 shadow-2xl shadow-black/30' : 'bg-transparent'}`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <button onClick={() => scrollTo('hero')} className="flex items-center gap-2 group">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-orange-500 to-amber-400 flex items-center justify-center shadow-lg shadow-orange-500/30 group-hover:shadow-orange-500/50 transition-all duration-300">
              <Fuel className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold text-white tracking-tight">Fuel<span className="text-orange-400">Sync</span></span>
          </button>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-6">
            {navLinks.map(({ label, id }) => (
              <button key={id} onClick={() => scrollTo(id)}
                className="text-sm font-medium text-slate-400 hover:text-white transition-colors duration-200">
                {label}
              </button>
            ))}
          </nav>

          {/* CTA Buttons */}
          <div className="hidden md:flex items-center gap-3">
            <Link to="/login" className="px-4 py-2 text-sm font-semibold text-white border border-white/20 rounded-lg hover:border-orange-400/60 hover:text-orange-300 transition-all duration-200">
              Login
            </Link>
            <Link to="/register" className="px-4 py-2 text-sm font-semibold bg-orange-500 hover:bg-orange-400 text-white rounded-lg shadow-lg shadow-orange-500/30 hover:shadow-orange-400/40 transition-all duration-200 flex items-center gap-1.5">
              Register Your Pump <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {/* Mobile toggle */}
          <button className="md:hidden p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/10" onClick={() => setMobileOpen(v => !v)}>
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
            className="md:hidden bg-slate-900/95 backdrop-blur-xl border-t border-white/10">
            <div className="px-4 py-4 flex flex-col gap-3">
              {navLinks.map(({ label, id }) => (
                <button key={id} onClick={() => { scrollTo(id); setMobileOpen(false); }}
                  className="text-slate-300 font-medium text-left py-1">{label}</button>
              ))}
              <div className="flex flex-col gap-2 pt-2 border-t border-white/10">
                <Link to="/login" className="px-4 py-2.5 text-sm font-semibold text-white border border-white/20 rounded-lg text-center" onClick={() => setMobileOpen(false)}>Login</Link>
                <Link to="/register" className="px-4 py-2.5 text-sm font-semibold bg-orange-500 text-white rounded-lg text-center" onClick={() => setMobileOpen(false)}>Register Your Pump</Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
}

// ═══════════════════════════════════════════════════════════════
//  DEMO VIDEO MODAL
// ═══════════════════════════════════════════════════════════════
function DemoModal({ onClose }) {
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 z-[100] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}>
      <motion.div initial={{ scale: 0.85, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.85, opacity: 0 }}
        className="w-full max-w-3xl bg-slate-900 border border-white/10 rounded-3xl overflow-hidden shadow-2xl"
        onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/10">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-orange-500 to-amber-400 flex items-center justify-center">
              <Fuel className="w-4 h-4 text-white" />
            </div>
            <span className="text-white font-semibold">FuelSync Platform Demo</span>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white p-1.5 rounded-lg hover:bg-white/10 transition-all">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Demo content - interactive preview */}
        <div className="p-6 space-y-4">
          <div className="aspect-video bg-gradient-to-br from-slate-800 to-slate-900 rounded-2xl border border-white/5 flex flex-col items-center justify-center gap-4">
            <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-orange-500 to-amber-400 flex items-center justify-center shadow-2xl shadow-orange-500/30">
              <Fuel className="w-10 h-10 text-white" />
            </div>
            <div className="text-center">
              <p className="text-white font-bold text-xl mb-1">FuelSync Dashboard</p>
              <p className="text-slate-400 text-sm">Experience the full platform</p>
            </div>
            <Link to="/login" onClick={onClose}
              className="px-6 py-3 bg-orange-500 hover:bg-orange-400 text-white font-bold rounded-xl flex items-center gap-2 transition-all shadow-lg shadow-orange-500/30">
              Try Live Demo <ExternalLink className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-3 gap-3">
            {[
              { label: 'Owner Dashboard', desc: 'Full analytics & management', color: 'from-orange-500/20 to-amber-500/20 border-orange-500/30' },
              { label: 'Customer Portal', desc: 'Loyalty & rewards view', color: 'from-indigo-500/20 to-purple-500/20 border-indigo-500/30' },
              { label: 'Super Admin', desc: 'Platform-wide control', color: 'from-emerald-500/20 to-teal-500/20 border-emerald-500/30' },
            ].map(d => (
              <div key={d.label} className={`p-3 rounded-xl bg-gradient-to-br ${d.color} border text-center`}>
                <p className="text-white font-semibold text-sm">{d.label}</p>
                <p className="text-slate-400 text-xs mt-0.5">{d.desc}</p>
              </div>
            ))}
          </div>

          <p className="text-center text-slate-500 text-xs">
            Login with demo credentials: <span className="text-orange-400">atharav@tyagipetrol.com</span> / <span className="text-orange-400">Owner@123</span>
          </p>
        </div>
      </motion.div>
    </motion.div>
  );
}

// ═══════════════════════════════════════════════════════════════
//  HERO SECTION
// ═══════════════════════════════════════════════════════════════
function HeroSection() {
  const [showDemo, setShowDemo] = useState(false);
  const [wordIndex, setWordIndex] = useState(0);
  const rotatingWords = ['Smarter.', 'Faster.', 'Digital.', 'Profitable.'];

  useEffect(() => {
    const t = setInterval(() => setWordIndex(i => (i + 1) % rotatingWords.length), 2000);
    return () => clearInterval(t);
  }, []);

  const floatingCards = [
    { label: 'Revenue Today', value: '₹1,24,500', change: '+18% vs yesterday', color: 'emerald', pos: 'top-36 left-8 xl:left-20' },
    { label: 'Active Customers', value: '1,248', change: '+34 new today', color: 'blue', pos: 'top-52 right-8 xl:right-20' },
    { label: 'Loyalty Redeemed', value: '8,920 pts', change: 'This week', color: 'orange', pos: 'bottom-44 left-8 xl:left-20' },
  ];

  return (
    <section id="hero" className="relative min-h-screen flex items-center justify-center overflow-hidden bg-[#080d1a]">
      {/* Rich layered background */}
      <div className="absolute inset-0" style={{ backgroundImage: `radial-gradient(ellipse 90% 55% at 50% -5%, rgba(249,115,22,0.14) 0%, transparent 65%), radial-gradient(ellipse 50% 40% at 85% 85%, rgba(99,102,241,0.09) 0%, transparent 60%)` }} />
      <div className="absolute inset-0 opacity-[0.06]" style={{ backgroundImage: `linear-gradient(rgba(249,115,22,0.8) 1px, transparent 1px), linear-gradient(90deg, rgba(249,115,22,0.8) 1px, transparent 1px)`, backgroundSize: '48px 48px' }} />
      {/* Glow orbs */}
      <div className="absolute top-1/3 left-1/4 w-80 h-80 bg-orange-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/3 w-80 h-80 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />

      {/* Floating live stat cards */}
      {floatingCards.map((card, i) => (
        <motion.div key={card.label}
          initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.2 + i * 0.25, duration: 0.7 }}
          className={`absolute hidden xl:block z-20 ${card.pos}`}>
          <motion.div animate={{ y: [0, -7, 0] }} transition={{ duration: 4 + i * 0.8, repeat: Infinity, ease: 'easeInOut' }}
            className="bg-slate-900/85 backdrop-blur-xl border border-white/10 rounded-2xl p-4 shadow-2xl min-w-[190px]">
            <p className="text-slate-400 text-xs mb-1.5">{card.label}</p>
            <p className="text-white font-bold text-xl">{card.value}</p>
            <div className="flex items-center gap-1.5 mt-1.5">
              <span className={`w-1.5 h-1.5 rounded-full bg-${card.color}-400 animate-pulse`} />
              <span className={`text-${card.color}-400 text-xs font-medium`}>{card.change}</span>
            </div>
          </motion.div>
        </motion.div>
      ))}

      <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center pt-36 pb-20">

        {/* Badge */}
        <motion.div initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-orange-500/10 border border-orange-500/25 text-orange-300 text-sm font-medium mb-8 backdrop-blur-sm">
          <span className="w-2 h-2 bg-orange-400 rounded-full animate-pulse" />
          India's Leading Petrol Pump Management Platform
        </motion.div>

        {/* HEADLINE */}
        <motion.div variants={fadeUp} initial="hidden" animate="visible" custom={1} className="mb-6">
          <h1 className="text-5xl sm:text-6xl lg:text-[78px] font-extrabold leading-[1.08] tracking-tight text-white">
            Your Petrol Pump,
            <br />
            <span className="bg-gradient-to-r from-orange-400 via-amber-300 to-orange-500 bg-clip-text text-transparent">Now Running </span>
            <AnimatePresence mode="wait">
              <motion.span key={wordIndex}
                initial={{ opacity: 0, y: 22, filter: 'blur(10px)' }}
                animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                exit={{ opacity: 0, y: -22, filter: 'blur(10px)' }}
                transition={{ duration: 0.38 }}
                className="bg-gradient-to-r from-orange-400 via-amber-300 to-orange-500 bg-clip-text text-transparent inline-block">
                {rotatingWords[wordIndex]}
              </motion.span>
            </AnimatePresence>
          </h1>
        </motion.div>

        {/* Subtitle */}
        <motion.p variants={fadeUp} initial="hidden" animate="visible" custom={2}
          className="text-lg sm:text-xl text-slate-400 max-w-2xl mx-auto mb-10 leading-relaxed">
          One platform for every petrol pump in India — manage staff, customers,
          loyalty rewards, live fuel pricing and detailed analytics, all from a single beautiful dashboard.
        </motion.p>

        {/* CTAs */}
        <motion.div variants={fadeUp} initial="hidden" animate="visible" custom={3}
          className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-10">
          <Link to="/register"
            className="group px-8 py-4 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-400 hover:to-amber-400 text-white font-bold text-lg rounded-2xl shadow-2xl shadow-orange-500/30 hover:shadow-orange-400/50 transition-all duration-300 flex items-center gap-2">
            Register Your Pump Free
            <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
          </Link>
          <button onClick={() => setShowDemo(true)}
            className="group px-8 py-4 border border-white/15 hover:border-orange-500/40 text-white font-semibold text-lg rounded-2xl hover:bg-orange-500/5 transition-all duration-300 flex items-center gap-3 backdrop-blur-sm">
            <span className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center group-hover:bg-orange-500/20 transition-colors">
              <Play className="w-4 h-4 text-orange-400 ml-0.5" />
            </span>
            See It In Action
          </button>
        </motion.div>

        {/* Trust badges */}
        <motion.div variants={fadeUp} initial="hidden" animate="visible" custom={4}
          className="flex flex-wrap items-center justify-center gap-5 text-slate-500 text-sm mb-12">
          {[
            { icon: '✓', text: 'Free 14-day trial' },
            { icon: '✓', text: 'No credit card needed' },
            { icon: '✓', text: 'Cancel anytime' },
            { icon: '🔒', text: 'Your data, fully isolated' },
          ].map(t => (
            <span key={t.text} className="flex items-center gap-1.5">
              <span className="text-emerald-400 font-bold text-base">{t.icon}</span>
              {t.text}
            </span>
          ))}
        </motion.div>

        {/* Oil company logos strip */}
        <motion.div variants={fadeUp} initial="hidden" animate="visible" custom={5}>
          <p className="text-slate-700 text-[11px] mb-3 uppercase tracking-[0.2em] font-semibold">Works with dealers of</p>
          <div className="flex items-center justify-center gap-5 flex-wrap">
            {[
              { name: 'Indian Oil', color: '#e11d48', letter: 'I' },
              { name: 'HPCL', color: '#2563eb', letter: 'H' },
              { name: 'BPCL', color: '#16a34a', letter: 'B' },
              { name: 'Nayara Energy', color: '#7c3aed', letter: 'N' },
              { name: 'Reliance BP', color: '#0891b2', letter: 'R' },
              { name: 'Shell', color: '#ca8a04', letter: 'S' },
            ].map(co => (
              <div key={co.name} className="flex items-center gap-2 opacity-35 hover:opacity-60 transition-opacity duration-300 cursor-default">
                <div className="w-5 h-5 rounded-full flex items-center justify-center text-white text-[10px] font-black flex-shrink-0"
                  style={{ backgroundColor: co.color }}>{co.letter}</div>
                <span className="text-slate-400 text-xs font-medium whitespace-nowrap">{co.name}</span>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Scroll cue */}
        <motion.button onClick={() => scrollTo('stats')} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 2.5 }}
          className="mt-14 flex flex-col items-center gap-1 text-slate-700 hover:text-slate-500 transition-colors mx-auto">
          <motion.div animate={{ y: [0, 6, 0] }} transition={{ repeat: Infinity, duration: 1.5 }}>
            <ChevronDown className="w-5 h-5" />
          </motion.div>
        </motion.button>
      </div>

      <AnimatePresence>
        {showDemo && <DemoModal onClose={() => setShowDemo(false)} />}
      </AnimatePresence>
    </section>
  );
}

// ═══════════════════════════════════════════════════════════════
//  STATS BAR
// ═══════════════════════════════════════════════════════════════
function StatsBar() {
  const { count: pumps, ref: r1 } = useCounter(500);
  const { count: customers, ref: r2 } = useCounter(50000);
  const { count: txns, ref: r3 } = useCounter(2);
  const stats = [
    { ref: r1, prefix: '', value: pumps, suffix: '+', label: 'Petrol Pumps', icon: <Fuel className="w-7 h-7 text-orange-400" /> },
    { ref: r2, prefix: '', value: customers.toLocaleString('en-IN'), suffix: '+', label: 'Happy Customers', icon: <Users className="w-7 h-7 text-indigo-400" /> },
    { ref: r3, prefix: '₹', value: txns, suffix: 'Cr+', label: 'Transactions Managed', icon: <IndianRupee className="w-7 h-7 text-emerald-400" /> },
  ];
  return (
    <section id="stats" className="py-16 bg-[#0f172a] border-y border-white/5">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {stats.map((s, i) => (
            <motion.div key={s.label} ref={s.ref} variants={scaleIn} initial="hidden" whileInView="visible" viewport={{ once: true }} custom={i}
              className="flex flex-col items-center text-center p-8 rounded-2xl bg-slate-800/40 border border-white/5 backdrop-blur-sm hover:border-orange-500/20 transition-all duration-300">
              <div className="mb-4 p-3 rounded-2xl bg-slate-700/50">{s.icon}</div>
              <div className="text-4xl sm:text-5xl font-extrabold text-white mb-2">{s.prefix}{s.value}{s.suffix}</div>
              <div className="text-slate-400 text-sm font-medium">{s.label}</div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ═══════════════════════════════════════════════════════════════
//  FEATURES
// ═══════════════════════════════════════════════════════════════
const features = [
  { icon: Building2, title: 'Multi-Tenant Architecture', desc: 'Each pump gets its own isolated data environment with unique slug-based routing. Scale to thousands of pumps without conflict.' },
  { icon: Gift, title: 'Loyalty & Rewards', desc: 'Reward loyal customers with points, tiers, and exclusive offers. Drive repeat visits and build lasting relationships.' },
  { icon: BarChart3, title: 'Real-time Analytics', desc: 'Visualize fuel sales, revenue, and customer trends with live charts. Make data-driven decisions at a glance.' },
  { icon: TrendingUp, title: 'Fuel Price Management', desc: 'Update MSP and retail prices instantly across your pump. Stay compliant and competitive in real time.' },
  { icon: Tag, title: 'Promotion Engine', desc: 'Launch flash sales, discount coupons, and campaign codes. Boost traffic and reward customers strategically.' },
  { icon: Shield, title: 'Role-Based Access', desc: 'Granular permissions for owners, staff, and customers. Your data stays exactly where it should be.' },
  { icon: Clock, title: 'Operating Hours & Shifts', desc: 'Set opening hours, manage shift schedules, and track staff attendance automatically.' },
  { icon: Lock, title: 'Data Security & Isolation', desc: 'Bank-grade data isolation ensures zero overlap between tenants. Your data is yours — always.' },
  { icon: HeartHandshake, title: 'Customer Feedback', desc: 'Collect ratings, reviews, and suggestions from customers. Act on real feedback to improve your service.' },
];

function FeaturesSection() {
  return (
    <section id="features" className="py-24 bg-[#0f172a]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }} className="text-center mb-16">
          <span className="inline-block px-4 py-1.5 rounded-full bg-orange-500/10 text-orange-400 text-sm font-semibold border border-orange-500/20 mb-4">Platform Features</span>
          <h2 className="text-3xl sm:text-5xl font-extrabold text-white mb-4">Everything Your Pump Needs</h2>
          <p className="text-slate-400 text-lg max-w-2xl mx-auto">From day-to-day operations to long-term growth — FuelSync has you covered.</p>
        </motion.div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feat, i) => {
            const Icon = feat.icon;
            return (
              <motion.div key={feat.title} variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }} custom={i}
                whileHover={{ y: -6, scale: 1.02 }}
                className="group p-6 rounded-2xl bg-[#1e293b] border border-white/5 hover:border-orange-500/40 hover:shadow-xl hover:shadow-orange-500/10 transition-all duration-300 cursor-default">
                <div className="w-12 h-12 rounded-xl bg-orange-500/15 border border-orange-500/20 flex items-center justify-center mb-5 group-hover:bg-orange-500/25 transition-colors">
                  <Icon className="w-6 h-6 text-orange-400" />
                </div>
                <h3 className="text-lg font-bold text-white mb-2">{feat.title}</h3>
                <p className="text-slate-400 text-sm leading-relaxed">{feat.desc}</p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

// ═══════════════════════════════════════════════════════════════
//  PRICING — reads from localStorage (set by Super Admin)
// ═══════════════════════════════════════════════════════════════
const DEFAULT_PLANS = [
  {
    id: 'starter', name: 'Starter', price: '999', period: '/mo', desc: 'Perfect for small pumps getting started.',
    features: ['2 staff accounts', '100 customers', 'Basic analytics', 'Transaction management', 'Loyalty program', 'Email support'],
    cta: 'Get Started', popular: false,
  },
  {
    id: 'standard', name: 'Standard', price: '2,499', period: '/mo', desc: 'The most popular plan for growing pumps.',
    features: ['10 staff accounts', '500 customers', 'Full analytics & reports', 'Promotion engine', 'Customer feedback', 'Priority email support'],
    cta: 'Start Free Trial', popular: true,
  },
  {
    id: 'enterprise', name: 'Enterprise', price: '4,999', period: '/mo', desc: 'For high-volume pumps that need it all.',
    features: ['Unlimited staff', 'Unlimited customers', 'Advanced analytics + exports', 'Custom promotions', 'Dedicated account manager', '24/7 priority support'],
    cta: 'Contact Sales', popular: false,
  },
];

const loadLandingPlans = () => {
  try {
    const saved = localStorage.getItem('fuelsync_plans');
    return saved ? JSON.parse(saved) : DEFAULT_PLANS;
  } catch { return DEFAULT_PLANS; }
};

function PricingSection() {
  const navigate = useNavigate();
  const [plans, setPlans] = useState(loadLandingPlans);

  // Reload from localStorage when tab becomes visible (after admin saves)
  useEffect(() => {
    const onFocus = () => setPlans(loadLandingPlans());
    window.addEventListener('focus', onFocus);
    return () => window.removeEventListener('focus', onFocus);
  }, []);
  return (
    <section id="pricing" className="py-24 bg-slate-950">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }} className="text-center mb-16">
          <span className="inline-block px-4 py-1.5 rounded-full bg-indigo-500/10 text-indigo-400 text-sm font-semibold border border-indigo-500/20 mb-4">Simple Pricing</span>
          <h2 className="text-3xl sm:text-5xl font-extrabold text-white mb-4">Plans That Scale With You</h2>
          <p className="text-slate-400 text-lg max-w-xl mx-auto">No hidden fees. No surprises. Choose the plan that fits your pump.</p>
        </motion.div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
          {plans.map((plan, i) => (
            <motion.div key={plan.id || plan.name} variants={scaleIn} initial="hidden" whileInView="visible" viewport={{ once: true }} custom={i}
              whileHover={{ scale: 1.03, y: -4 }}
              className={`relative flex flex-col p-8 rounded-2xl border transition-all duration-300 ${plan.popular ? 'bg-gradient-to-b from-orange-950/60 to-slate-900 border-orange-500 shadow-2xl shadow-orange-500/20' : 'bg-[#1e293b] border-white/10 hover:border-white/20'}`}>
              {plan.popular && (
                <div className="absolute -top-4 left-1/2 -translate-x-1/2">
                  <span className="px-4 py-1.5 rounded-full bg-gradient-to-r from-orange-500 to-amber-400 text-white text-xs font-bold shadow-lg">⭐ MOST POPULAR</span>
                </div>
              )}
              <div className="mb-6">
                <h3 className="text-xl font-bold text-white mb-1">{plan.name}</h3>
                <p className="text-slate-400 text-sm mb-4">{plan.desc}</p>
                <div className="flex items-end gap-1">
                  <span className="text-4xl font-extrabold text-white">₹{plan.price}</span>
                  <span className="text-slate-400 mb-1">{plan.period}</span>
                </div>
              </div>
              <ul className="flex-1 space-y-3 mb-8">
                {(plan.features || []).map(f => (
                  <li key={f} className="flex items-center gap-2.5 text-sm text-slate-300">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />{f}
                  </li>
                ))}
              </ul>
              <button
                onClick={() => plan.name === 'Enterprise' ? scrollTo('contact') : navigate('/register')}
                className={`w-full py-3 rounded-xl font-bold text-center transition-all duration-200 ${plan.popular ? 'bg-gradient-to-r from-orange-500 to-amber-400 hover:from-orange-400 hover:to-amber-300 text-white shadow-lg shadow-orange-500/30' : 'border border-white/20 hover:border-white/40 text-white hover:bg-white/5'}`}>
                {plan.cta}
              </button>
            </motion.div>
          ))}
        </div>
        <motion.p variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }}
          className="text-center text-slate-500 text-sm mt-8">
          ✨ All plans include a <span className="text-orange-400 font-medium">14-day free trial</span>. No credit card required.
        </motion.p>
      </div>
    </section>
  );
}

// ═══════════════════════════════════════════════════════════════
//  HOW IT WORKS
// ═══════════════════════════════════════════════════════════════
const steps = [
  { step: 1, title: 'Register Your Pump', desc: 'Sign up with your pump details. Get your unique slug URL in minutes — no technical knowledge needed.' },
  { step: 2, title: 'Add Staff & Customers', desc: 'Invite your team with role-based access. Share your branded customer portal link for self-registration.' },
  { step: 3, title: 'Grow with Analytics', desc: 'Track sales, reward loyalty, run promotions, and watch your business grow — all from your dashboard.' },
];

function HowItWorksSection() {
  return (
    <section id="how-it-works" className="py-24 bg-[#0f172a]">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }} className="text-center mb-16">
          <span className="inline-block px-4 py-1.5 rounded-full bg-emerald-500/10 text-emerald-400 text-sm font-semibold border border-emerald-500/20 mb-4">Get Started in Minutes</span>
          <h2 className="text-3xl sm:text-5xl font-extrabold text-white mb-4">How It Works</h2>
          <p className="text-slate-400 text-lg">Three simple steps to transform your pump operations.</p>
        </motion.div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10 relative">
          <div className="hidden md:block absolute top-10 left-[20%] right-[20%] h-0.5 bg-gradient-to-r from-transparent via-orange-500/30 to-transparent" />
          {steps.map((s, i) => (
            <motion.div key={s.step} variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }} custom={i}
              className="flex flex-col items-center text-center">
              <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-orange-500 to-amber-400 flex items-center justify-center text-3xl font-extrabold text-white shadow-xl shadow-orange-500/30 mb-6 relative z-10">
                {s.step}
              </div>
              <h3 className="text-xl font-bold text-white mb-3">{s.title}</h3>
              <p className="text-slate-400 text-sm leading-relaxed max-w-xs">{s.desc}</p>
            </motion.div>
          ))}
        </div>
        <motion.div variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }} className="text-center mt-12">
          <Link to="/register" className="inline-flex items-center gap-2 px-8 py-4 bg-orange-500 hover:bg-orange-400 text-white font-bold rounded-2xl shadow-lg shadow-orange-500/30 transition-all duration-200">
            Get Started Now <ArrowRight className="w-5 h-5" />
          </Link>
        </motion.div>
      </div>
    </section>
  );
}

// ═══════════════════════════════════════════════════════════════
//  TESTIMONIALS
// ═══════════════════════════════════════════════════════════════
const testimonials = [
  { name: 'Rajesh Sharma', pump: 'HP Fuels, Noida', rating: 5, avatar: 'RS', quote: 'FuelSync completely transformed how we manage our pump. The loyalty system alone brought back 40% of our regular customers. Absolutely worth every rupee.' },
  { name: 'Priya Tyagi', pump: 'Bharat Petroleum, Agra', rating: 5, avatar: 'PT', quote: 'The analytics dashboard is incredible. I can see real-time fuel sales, track staff performance, and manage promotions — all from my phone. Game changer!' },
  { name: 'Sunil Verma', pump: 'Indian Oil, Meerut', rating: 5, avatar: 'SV', quote: 'We switched from manual ledgers to FuelSync in a week. The onboarding was seamless, support was fantastic, and customers love the rewards program.' },
];

function TestimonialsSection() {
  return (
    <section className="py-24 bg-slate-950">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }} className="text-center mb-16">
          <span className="inline-block px-4 py-1.5 rounded-full bg-yellow-500/10 text-yellow-400 text-sm font-semibold border border-yellow-500/20 mb-4">Customer Stories</span>
          <h2 className="text-3xl sm:text-5xl font-extrabold text-white mb-4">Loved by Pump Owners</h2>
          <p className="text-slate-400 text-lg">Real results from real petrol pump owners across India.</p>
        </motion.div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {testimonials.map((t, i) => (
            <motion.div key={t.name} variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }} custom={i}
              whileHover={{ y: -6 }}
              className="p-6 rounded-2xl bg-[#1e293b] border border-white/5 hover:border-yellow-500/20 transition-all duration-300">
              <div className="flex gap-1 mb-4">
                {Array.from({ length: t.rating }).map((_, j) => <Star key={j} className="w-4 h-4 text-yellow-400 fill-yellow-400" />)}
              </div>
              <p className="text-slate-300 text-sm leading-relaxed mb-6 italic">&ldquo;{t.quote}&rdquo;</p>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-orange-500 to-amber-400 flex items-center justify-center text-white text-sm font-bold flex-shrink-0">{t.avatar}</div>
                <div>
                  <div className="text-white font-semibold text-sm">{t.name}</div>
                  <div className="text-slate-400 text-xs">{t.pump}</div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ═══════════════════════════════════════════════════════════════
//  ABOUT SECTION
// ═══════════════════════════════════════════════════════════════
function AboutSection() {
  return (
    <section id="about" className="py-24 bg-[#0f172a]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          <motion.div variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }}>
            <span className="inline-block px-4 py-1.5 rounded-full bg-violet-500/10 text-violet-400 text-sm font-semibold border border-violet-500/20 mb-4">About FuelSync</span>
            <h2 className="text-3xl sm:text-5xl font-extrabold text-white mb-6 leading-tight">
              Built for India's <span className="text-orange-400">Fuel Station</span> Owners
            </h2>
            <p className="text-slate-400 leading-relaxed mb-6">
              FuelSync was born out of a simple observation — India has over 80,000 petrol pumps, yet most still rely on manual ledgers, Excel sheets, and disconnected systems for managing their day-to-day operations.
            </p>
            <p className="text-slate-400 leading-relaxed mb-8">
              We built FuelSync to change that. A modern, cloud-based SaaS platform purpose-built for the Indian fuel retail industry — helping pump owners digitize, automate, and scale their operations.
            </p>
            <div className="grid grid-cols-2 gap-4">
              {[
                { value: '2024', label: 'Founded' },
                { value: '80,000+', label: 'Pumps in India' },
                { value: '₹0', label: 'Setup Cost' },
                { value: '24/7', label: 'Platform Uptime' },
              ].map(s => (
                <div key={s.label} className="p-4 rounded-xl bg-slate-800/50 border border-white/5">
                  <div className="text-2xl font-extrabold text-orange-400 mb-1">{s.value}</div>
                  <div className="text-slate-400 text-sm">{s.label}</div>
                </div>
              ))}
            </div>
          </motion.div>

          <motion.div variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }} custom={1} className="space-y-4">
            {[
              { title: 'Our Mission', desc: 'To digitize and empower every petrol pump in India with affordable, modern SaaS tools — making complex operations simple.', color: 'border-orange-500/30 bg-orange-500/5' },
              { title: 'Data Privacy First', desc: 'Complete tenant isolation ensures your business data is never mixed with another pump\'s data. Your data is encrypted, backed up daily, and belongs solely to you.', color: 'border-indigo-500/30 bg-indigo-500/5' },
              { title: 'Made in India 🇮🇳', desc: 'Built specifically for the Indian fuel retail market. We understand local regulations, GST compliance, oil company partnerships, and dealer requirements.', color: 'border-emerald-500/30 bg-emerald-500/5' },
            ].map((item, i) => (
              <motion.div key={item.title} variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }} custom={i + 1}
                className={`p-6 rounded-2xl border ${item.color} transition-all duration-300`}>
                <h3 className="text-white font-bold text-lg mb-2">{item.title}</h3>
                <p className="text-slate-400 text-sm leading-relaxed">{item.desc}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </div>
    </section>
  );
}

// ═══════════════════════════════════════════════════════════════
//  FAQ SECTION
// ═══════════════════════════════════════════════════════════════
const faqs = [
  { q: 'What is FuelSync?', a: 'FuelSync is a multi-tenant SaaS platform built specifically for petrol pump owners. It provides tools for managing staff, customers, fuel pricing, loyalty programs, promotions, and in-depth analytics — all in one unified platform.' },
  { q: 'How is data isolated between different pumps?', a: 'Each pump operates in a completely isolated environment identified by a unique slug (e.g., hp-fuels). All data — customers, transactions, pricing, promotions — is scoped to that pump. There is zero data overlap between tenants, guaranteed by our architecture.' },
  { q: 'Can I try FuelSync before paying?', a: 'Absolutely! Every new registration comes with a free 14-day trial on the Standard plan. No credit card required. Experience the full feature set before committing to a subscription.' },
  { q: 'How do my customers register?', a: "Your customers get a branded registration link: /join/your-pump-slug. They sign up once and get access to your loyalty program, view transaction history, redeem rewards, and receive promotional notifications." },
  { q: "What's included in the Enterprise plan?", a: 'Enterprise includes unlimited staff and customer accounts, advanced analytics with data exports, custom promotion workflows, a dedicated account manager, 24/7 priority support, and SLA guarantees.' },
  { q: 'Can I use FuelSync on mobile?', a: 'Yes! FuelSync is fully responsive and works on all devices — desktop, tablet, and mobile. Your staff can record transactions, and customers can check their loyalty points from any smartphone.' },
];

function FAQSection() {
  const [openIndex, setOpenIndex] = useState(null);
  return (
    <section id="faq" className="py-24 bg-slate-950">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }} className="text-center mb-16">
          <span className="inline-block px-4 py-1.5 rounded-full bg-slate-700/50 text-slate-300 text-sm font-semibold border border-white/10 mb-4">Got Questions?</span>
          <h2 className="text-3xl sm:text-5xl font-extrabold text-white mb-4">Frequently Asked Questions</h2>
          <p className="text-slate-400">Can't find your answer? <button onClick={() => scrollTo('contact')} className="text-orange-400 hover:text-orange-300 underline underline-offset-2">Contact us</button></p>
        </motion.div>
        <div className="space-y-3">
          {faqs.map((faq, i) => (
            <motion.div key={i} variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }} custom={i}
              className="rounded-2xl bg-[#1e293b] border border-white/5 overflow-hidden">
              <button onClick={() => setOpenIndex(openIndex === i ? null : i)}
                className="w-full flex items-center justify-between px-6 py-5 text-left hover:bg-white/5 transition-colors">
                <span className="text-white font-semibold text-sm pr-4">{faq.q}</span>
                {openIndex === i ? <ChevronUp className="w-5 h-5 text-orange-400 flex-shrink-0" /> : <ChevronDown className="w-5 h-5 text-slate-400 flex-shrink-0" />}
              </button>
              <AnimatePresence>
                {openIndex === i && (
                  <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.3, ease: 'easeInOut' }} className="overflow-hidden">
                    <div className="px-6 pb-5 text-slate-400 text-sm leading-relaxed border-t border-white/5 pt-4">{faq.a}</div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ═══════════════════════════════════════════════════════════════
//  CONTACT SECTION
// ═══════════════════════════════════════════════════════════════
function ContactSection() {
  const [form, setForm] = useState({ name: '', email: '', phone: '', message: '' });
  const [sent, setSent] = useState(false);
  const [sending, setSending] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSending(true);
    await new Promise(r => setTimeout(r, 1200));
    setSending(false);
    setSent(true);
  };

  return (
    <section id="contact" className="py-24 bg-[#0f172a]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }} className="text-center mb-16">
          <span className="inline-block px-4 py-1.5 rounded-full bg-orange-500/10 text-orange-400 text-sm font-semibold border border-orange-500/20 mb-4">Get in Touch</span>
          <h2 className="text-3xl sm:text-5xl font-extrabold text-white mb-4">We're Here to Help</h2>
          <p className="text-slate-400 text-lg max-w-xl mx-auto">Have questions about pricing, enterprise plans, or integrations? Our team typically responds within 2 hours.</p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Contact Info */}
          <motion.div variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }} className="space-y-6">
            {[
              { icon: Mail, label: 'Email Us', value: 'support@fuelsync.in', href: 'mailto:support@fuelsync.in', color: 'text-orange-400 bg-orange-500/10 border-orange-500/20' },
              { icon: Phone, label: 'Call Us', value: '+91 98765 43210', href: 'tel:+919876543210', color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20' },
              { icon: MapPin, label: 'Our Office', value: 'Sector 18, Noida, Uttar Pradesh — 201301', href: null, color: 'text-indigo-400 bg-indigo-500/10 border-indigo-500/20' },
            ].map(({ icon: Icon, label, value, href, color }) => (
              <div key={label} className="flex items-start gap-4 p-5 rounded-2xl bg-slate-800/40 border border-white/5 hover:border-white/10 transition-all">
                <div className={`p-3 rounded-xl border ${color} flex-shrink-0`}>
                  <Icon className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-slate-400 text-xs mb-1">{label}</p>
                  {href ? (
                    <a href={href} className="text-white font-semibold hover:text-orange-400 transition-colors">{value}</a>
                  ) : (
                    <p className="text-white font-semibold">{value}</p>
                  )}
                </div>
              </div>
            ))}

            <div className="p-6 rounded-2xl bg-gradient-to-br from-orange-500/10 to-amber-500/5 border border-orange-500/20">
              <h3 className="text-white font-bold mb-2">Enterprise Enquiries</h3>
              <p className="text-slate-400 text-sm leading-relaxed mb-4">Looking for a custom plan, white-label solution, or API access? Let's talk about your specific needs.</p>
              <a href="mailto:enterprise@fuelsync.in" className="text-orange-400 font-semibold text-sm hover:text-orange-300 flex items-center gap-1">
                enterprise@fuelsync.in <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </motion.div>

          {/* Contact Form */}
          <motion.div variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }} custom={1}>
            {sent ? (
              <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
                className="h-full flex flex-col items-center justify-center text-center p-10 rounded-2xl bg-emerald-500/10 border border-emerald-500/30">
                <div className="w-16 h-16 rounded-full bg-emerald-500/20 flex items-center justify-center mb-4">
                  <CheckCircle2 className="w-8 h-8 text-emerald-400" />
                </div>
                <h3 className="text-white font-bold text-xl mb-2">Message Sent!</h3>
                <p className="text-slate-400">Thanks for reaching out. We'll get back to you within 2 hours.</p>
                <button onClick={() => { setSent(false); setForm({ name: '', email: '', phone: '', message: '' }); }}
                  className="mt-6 px-6 py-2 rounded-xl border border-white/20 text-slate-300 hover:text-white text-sm transition-colors">
                  Send Another
                </button>
              </motion.div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4 p-8 rounded-2xl bg-slate-900 border border-white/5">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-1.5">Your Name</label>
                    <input required type="text" value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))}
                      placeholder="Rajesh Sharma"
                      className="w-full bg-slate-800 border border-slate-700 text-white placeholder-slate-500 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500 transition-all" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-1.5">Phone</label>
                    <input type="tel" value={form.phone} onChange={e => setForm(p => ({ ...p, phone: e.target.value }))}
                      placeholder="98765 43210"
                      className="w-full bg-slate-800 border border-slate-700 text-white placeholder-slate-500 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500 transition-all" />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1.5">Email Address</label>
                  <input required type="email" value={form.email} onChange={e => setForm(p => ({ ...p, email: e.target.value }))}
                    placeholder="rajesh@example.com"
                    className="w-full bg-slate-800 border border-slate-700 text-white placeholder-slate-500 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500 transition-all" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1.5">Message</label>
                  <textarea required rows={5} value={form.message} onChange={e => setForm(p => ({ ...p, message: e.target.value }))}
                    placeholder="Tell us about your pump and what you need help with..."
                    className="w-full bg-slate-800 border border-slate-700 text-white placeholder-slate-500 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500 transition-all resize-none" />
                </div>
                <button type="submit" disabled={sending}
                  className="w-full py-3.5 bg-orange-500 hover:bg-orange-400 disabled:opacity-70 text-white font-bold rounded-xl flex items-center justify-center gap-2 transition-all shadow-lg shadow-orange-500/25">
                  {sending ? (
                    <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Sending...</>
                  ) : (
                    <><Send className="w-4 h-4" /> Send Message</>
                  )}
                </button>
              </form>
            )}
          </motion.div>
        </div>
      </div>
    </section>
  );
}

// ═══════════════════════════════════════════════════════════════
//  CTA BANNER
// ═══════════════════════════════════════════════════════════════
function CTABanner() {
  return (
    <section className="py-24 bg-slate-950">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div variants={scaleIn} initial="hidden" whileInView="visible" viewport={{ once: true }}
          className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-orange-600 via-orange-500 to-amber-400 p-12 text-center shadow-2xl shadow-orange-500/30">
          <div className="absolute inset-0 opacity-10" style={{ backgroundImage: `linear-gradient(rgba(255,255,255,0.3) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.3) 1px, transparent 1px)`, backgroundSize: '40px 40px' }} />
          <div className="absolute -top-20 -right-20 w-64 h-64 bg-white/10 rounded-full blur-3xl" />
          <div className="absolute -bottom-20 -left-20 w-64 h-64 bg-black/10 rounded-full blur-3xl" />
          <div className="relative z-10">
            <motion.div initial={{ scale: 0 }} whileInView={{ scale: 1 }} viewport={{ once: true }} transition={{ type: 'spring', stiffness: 200, delay: 0.2 }}
              className="w-16 h-16 rounded-2xl bg-white/20 flex items-center justify-center mx-auto mb-6">
              <Fuel className="w-8 h-8 text-white" />
            </motion.div>
            <h2 className="text-3xl sm:text-5xl font-extrabold text-white mb-4 leading-tight">Ready to Transform Your Pump?</h2>
            <p className="text-orange-100 text-lg mb-8 max-w-xl mx-auto">Join 500+ pump owners already running smarter operations with FuelSync. Start your free trial today.</p>
            <Link to="/register" className="inline-flex items-center gap-2 px-10 py-4 bg-white text-orange-600 font-extrabold text-lg rounded-2xl hover:bg-orange-50 shadow-xl shadow-black/20 hover:shadow-black/30 transition-all duration-200">
              Start Free 14-Day Trial <ArrowRight className="w-5 h-5" />
            </Link>
            <p className="text-orange-200 text-sm mt-4">✓ No credit card &nbsp;·&nbsp; ✓ Full Standard plan access &nbsp;·&nbsp; ✓ Cancel anytime</p>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

// ═══════════════════════════════════════════════════════════════
//  FOOTER
// ═══════════════════════════════════════════════════════════════
function Footer() {
  const footerLinks = {
    Product: [
      { label: 'Features', action: () => scrollTo('features') },
      { label: 'Pricing', action: () => scrollTo('pricing') },
      { label: 'How It Works', action: () => scrollTo('how-it-works') },
      { label: 'Security', action: () => scrollTo('about') },
    ],
    Resources: [
      { label: 'Register Your Pump', href: '/register' },
      { label: 'Login', href: '/login' },
      { label: 'FAQ', action: () => scrollTo('faq') },
      { label: 'Contact Support', action: () => scrollTo('contact') },
    ],
    Company: [
      { label: 'About Us', action: () => scrollTo('about') },
      { label: 'Contact', action: () => scrollTo('contact') },
      { label: 'Terms of Service', href: null, modal: 'terms' },
      { label: 'Privacy Policy', href: null, modal: 'privacy' },
    ],
  };

  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-slate-950 border-t border-white/5 pt-16 pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-12 mb-12">
          {/* Brand */}
          <div className="lg:col-span-2">
            <button onClick={() => scrollTo('hero')} className="flex items-center gap-2 mb-4">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-orange-500 to-amber-400 flex items-center justify-center">
                <Fuel className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-bold text-white">Fuel<span className="text-orange-400">Sync</span></span>
            </button>
            <p className="text-slate-400 text-sm leading-relaxed max-w-xs mb-4">
              The all-in-one SaaS platform for modern petrol pump management. Built for Indian fuel station owners.
            </p>
            <div className="flex items-center gap-2 mb-6">
              <span className="text-xs text-slate-500">🇮🇳 Made in India</span>
              <span className="text-slate-700">·</span>
              <span className="text-xs text-slate-500">🔒 Secure & Isolated</span>
            </div>
            {/* Social */}
            <div className="flex items-center gap-3">
              {[
                { Icon: Twitter, label: 'Twitter', href: 'https://twitter.com' },
                { Icon: Linkedin, label: 'LinkedIn', href: 'https://linkedin.com' },
                { Icon: Github, label: 'GitHub', href: 'https://github.com' },
                { Icon: Mail, label: 'Email', href: 'mailto:support@fuelsync.in' },
              ].map(({ Icon, label, href }) => (
                <a key={label} href={href} target={href.startsWith('http') ? '_blank' : undefined} rel="noopener noreferrer" aria-label={label}
                  className="w-9 h-9 rounded-lg bg-slate-800 hover:bg-orange-500/20 border border-white/5 hover:border-orange-500/30 flex items-center justify-center text-slate-400 hover:text-orange-400 transition-all duration-200">
                  <Icon className="w-4 h-4" />
                </a>
              ))}
            </div>
          </div>

          {/* Link columns */}
          {Object.entries(footerLinks).map(([category, items]) => (
            <div key={category}>
              <h4 className="text-white font-semibold text-sm mb-4">{category}</h4>
              <ul className="space-y-3">
                {items.map((item) => (
                  <li key={item.label}>
                    {item.href ? (
                      <Link to={item.href} className="text-slate-400 hover:text-white text-sm transition-colors duration-200">{item.label}</Link>
                    ) : item.action ? (
                      <button onClick={item.action} className="text-slate-400 hover:text-white text-sm transition-colors duration-200 text-left">{item.label}</button>
                    ) : (
                      <span className="text-slate-600 text-sm cursor-not-allowed">{item.label}</span>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Bottom bar */}
        <div className="border-t border-white/5 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-slate-500 text-sm">© {currentYear} FuelSync Technologies Pvt. Ltd. All rights reserved.</p>
          <div className="flex items-center gap-2 text-slate-600 text-xs">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            All systems operational
          </div>
        </div>
      </div>
    </footer>
  );
}

// ═══════════════════════════════════════════════════════════════
//  PAGE ASSEMBLY
// ═══════════════════════════════════════════════════════════════
export default function Landing() {
  return (
    <div className="min-h-screen bg-[#0f172a] text-white antialiased">
      <Navbar />
      <main>
        <HeroSection />
        <StatsBar />
        <FeaturesSection />
        <PricingSection />
        <HowItWorksSection />
        <TestimonialsSection />
        <AboutSection />
        <FAQSection />
        <ContactSection />
        <CTABanner />
      </main>
      <Footer />
    </div>
  );
}
