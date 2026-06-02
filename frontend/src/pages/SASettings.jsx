import { useState } from 'react';
import { Settings, Shield, Bell, Globe, Database, Save, CheckCircle, Tag, Plus, Trash2, GripVertical } from 'lucide-react';

// ── Default plans (used if nothing saved in localStorage) ────
const DEFAULT_PLANS = [
    {
        id: 'starter',
        name: 'Starter',
        price: '999',
        period: '/mo',
        desc: 'Perfect for small pumps getting started.',
        features: ['2 staff accounts', '100 customers', 'Basic analytics', 'Transaction management', 'Loyalty program', 'Email support'],
        cta: 'Get Started',
        popular: false,
    },
    {
        id: 'standard',
        name: 'Standard',
        price: '2,499',
        period: '/mo',
        desc: 'The most popular plan for growing pumps.',
        features: ['10 staff accounts', '500 customers', 'Full analytics & reports', 'Promotion engine', 'Customer feedback', 'Priority email support'],
        cta: 'Start Free Trial',
        popular: true,
    },
    {
        id: 'enterprise',
        name: 'Enterprise',
        price: '4,999',
        period: '/mo',
        desc: 'For high-volume pumps that need it all.',
        features: ['Unlimited staff', 'Unlimited customers', 'Advanced analytics + exports', 'Custom promotions', 'Dedicated account manager', '24/7 priority support'],
        cta: 'Contact Sales',
        popular: false,
    },
];

export const loadPlans = () => {
    try {
        const saved = localStorage.getItem('fuelsync_plans');
        return saved ? JSON.parse(saved) : DEFAULT_PLANS;
    } catch { return DEFAULT_PLANS; }
};

const savePlans = (plans) => {
    localStorage.setItem('fuelsync_plans', JSON.stringify(plans));
};

// ── Sub-components ────────────────────────────────────────────
const Section = ({ icon: Icon, title, children }) => (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
        <div className="flex items-center gap-3 mb-5 pb-4 border-b border-slate-800">
            <div className="w-9 h-9 rounded-xl bg-orange-500/10 border border-orange-500/20 flex items-center justify-center">
                <Icon className="w-4 h-4 text-orange-400" />
            </div>
            <h2 className="text-white font-semibold">{title}</h2>
        </div>
        {children}
    </div>
);

const Toggle = ({ label, desc, value, onChange }) => (
    <div className="flex items-center justify-between py-3 border-b border-slate-800/50 last:border-0">
        <div>
            <p className="text-white text-sm font-medium">{label}</p>
            <p className="text-slate-500 text-xs mt-0.5">{desc}</p>
        </div>
        <button onClick={() => onChange(!value)}
            className={`w-11 h-6 rounded-full relative transition-colors ${value ? 'bg-orange-500' : 'bg-slate-700'}`}>
            <div className={`w-4 h-4 bg-white rounded-full absolute top-1 shadow transition-all ${value ? 'right-1' : 'left-1'}`} />
        </button>
    </div>
);

const inputCls = "w-full bg-slate-800 border border-slate-700 text-white rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-orange-500 transition-colors placeholder-slate-500";

// ════════════════════════════════════════════════════════════
//  PLAN EDITOR CARD
// ════════════════════════════════════════════════════════════
function PlanCard({ plan, onChange, onDelete, isOnly }) {
    const updateField = (field, value) => onChange({ ...plan, [field]: value });

    const addFeature = () => onChange({ ...plan, features: [...plan.features, ''] });
    const updateFeature = (i, val) => {
        const f = [...plan.features];
        f[i] = val;
        onChange({ ...plan, features: f });
    };
    const removeFeature = (i) => onChange({ ...plan, features: plan.features.filter((_, idx) => idx !== i) });

    return (
        <div className={`bg-slate-800/60 border rounded-2xl p-5 space-y-4 ${plan.popular ? 'border-orange-500/50' : 'border-slate-700'}`}>
            {/* Header row */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <span className={`text-xs px-2 py-0.5 rounded-full font-semibold ${plan.popular ? 'bg-orange-500/20 text-orange-400' : 'bg-slate-700 text-slate-300'}`}>
                        {plan.popular ? '⭐ Most Popular' : 'Plan'}
                    </span>
                </div>
                <div className="flex items-center gap-2">
                    {/* Popular toggle */}
                    <button onClick={() => updateField('popular', !plan.popular)}
                        className={`px-3 py-1 rounded-lg text-xs font-medium border transition-all ${plan.popular ? 'border-orange-500/50 text-orange-400 bg-orange-500/10' : 'border-slate-600 text-slate-400 hover:border-orange-500/30 hover:text-orange-400'}`}>
                        {plan.popular ? 'Remove Popular' : 'Mark Popular'}
                    </button>
                    {!isOnly && (
                        <button onClick={onDelete}
                            className="p-1.5 rounded-lg text-slate-500 hover:text-red-400 hover:bg-red-400/10 transition-all">
                            <Trash2 className="w-4 h-4" />
                        </button>
                    )}
                </div>
            </div>

            {/* Plan name + price */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                    <label className="block text-xs font-medium text-slate-400 mb-1.5">Plan Name</label>
                    <input value={plan.name} onChange={e => updateField('name', e.target.value)} placeholder="e.g. Starter" className={inputCls} />
                </div>
                <div>
                    <label className="block text-xs font-medium text-slate-400 mb-1.5">Price (₹, no comma for math)</label>
                    <div className="relative">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm">₹</span>
                        <input value={plan.price} onChange={e => updateField('price', e.target.value)} placeholder="999" className={`${inputCls} pl-7`} />
                    </div>
                </div>
            </div>

            {/* Description + CTA */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                    <label className="block text-xs font-medium text-slate-400 mb-1.5">Description</label>
                    <input value={plan.desc} onChange={e => updateField('desc', e.target.value)} placeholder="Short plan description" className={inputCls} />
                </div>
                <div>
                    <label className="block text-xs font-medium text-slate-400 mb-1.5">Button Text</label>
                    <input value={plan.cta} onChange={e => updateField('cta', e.target.value)} placeholder="Get Started" className={inputCls} />
                </div>
            </div>

            {/* Features list */}
            <div>
                <div className="flex items-center justify-between mb-2">
                    <label className="text-xs font-medium text-slate-400">Features</label>
                    <button onClick={addFeature}
                        className="flex items-center gap-1 text-xs text-orange-400 hover:text-orange-300 transition-colors">
                        <Plus className="w-3 h-3" /> Add feature
                    </button>
                </div>
                <div className="space-y-2">
                    {plan.features.map((f, i) => (
                        <div key={i} className="flex items-center gap-2">
                            <span className="text-emerald-400 flex-shrink-0">✓</span>
                            <input value={f} onChange={e => updateFeature(i, e.target.value)}
                                placeholder="e.g. 10 staff accounts"
                                className="flex-1 bg-slate-800 border border-slate-700 text-white rounded-lg px-3 py-1.5 text-xs focus:outline-none focus:border-orange-500 placeholder-slate-600" />
                            <button onClick={() => removeFeature(i)}
                                className="text-slate-600 hover:text-red-400 transition-colors flex-shrink-0">
                                <Trash2 className="w-3.5 h-3.5" />
                            </button>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}

// ════════════════════════════════════════════════════════════
//  MAIN SETTINGS PAGE
// ════════════════════════════════════════════════════════════
export default function SASettings() {
    const [saved, setSaved]         = useState(false);
    const [plansSaved, setPlansSaved] = useState(false);
    const [plans, setPlans]         = useState(loadPlans);

    const [settings, setSettings] = useState({
        maintenanceMode: false,
        newRegistrations: true,
        emailNotifications: true,
        smsAlerts: false,
        autoSuspendTrials: true,
        trialDays: 14,
        platformName: 'FuelSync',
        supportEmail: 'support@fuelsync.in',
    });

    const toggle = (key) => setSettings(p => ({ ...p, [key]: !p[key] }));
    const handleSave = () => { setSaved(true); setTimeout(() => setSaved(false), 2500); };

    const updatePlan = (idx, updated) => setPlans(prev => prev.map((p, i) => i === idx ? updated : p));
    const deletePlan = (idx) => setPlans(prev => prev.filter((_, i) => i !== idx));
    const addPlan = () => setPlans(prev => [...prev, {
        id: `plan_${Date.now()}`,
        name: 'New Plan',
        price: '1,999',
        period: '/mo',
        desc: 'Description of the new plan.',
        features: ['Feature one', 'Feature two'],
        cta: 'Get Started',
        popular: false,
    }]);

    const handleSavePlans = () => {
        savePlans(plans);
        setPlansSaved(true);
        setTimeout(() => setPlansSaved(false), 2500);
    };

    const handleResetPlans = () => {
        if (window.confirm('Reset plans to defaults?')) {
            setPlans(DEFAULT_PLANS);
            savePlans(DEFAULT_PLANS);
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-xl sm:text-2xl font-bold text-white">Platform Settings</h1>
                    <p className="text-slate-400 text-xs sm:text-sm mt-1">Global configuration for the FuelSync platform</p>
                </div>
                <button onClick={handleSave}
                    className={`flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl font-semibold text-sm transition-all w-full sm:w-auto ${saved ? 'bg-emerald-500 text-white' : 'bg-orange-500 hover:bg-orange-400 text-white shadow-lg shadow-orange-500/25'}`}>
                    {saved ? <><CheckCircle className="w-4 h-4" /> Saved!</> : <><Save className="w-4 h-4" /> Save Settings</>}
                </button>
            </div>

            <div className="max-w-3xl space-y-6">

                {/* ══ PRICING PLANS EDITOR ══════════════════════════════ */}
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-5 pb-4 border-b border-slate-800">
                        <div className="flex items-center gap-3">
                            <div className="w-9 h-9 rounded-xl bg-orange-500/10 border border-orange-500/20 flex items-center justify-center flex-shrink-0">
                                <Tag className="w-4 h-4 text-orange-400" />
                            </div>
                            <div>
                                <h2 className="text-white font-semibold text-sm sm:text-base">Pricing Plans</h2>
                                <p className="text-slate-500 text-xs mt-0.5">Edit plans shown on the public landing page</p>
                            </div>
                        </div>
                        <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
                            <button onClick={handleResetPlans}
                                className="px-3 py-2 rounded-xl border border-slate-700 text-slate-400 hover:text-white text-xs font-medium transition-colors">
                                Reset Defaults
                            </button>
                            <button onClick={addPlan}
                                className="flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-700 text-slate-300 hover:border-orange-500/50 hover:text-orange-400 text-xs font-medium transition-all">
                                <Plus className="w-3.5 h-3.5" /> Add Plan
                            </button>
                            <button onClick={handleSavePlans}
                                className={`flex items-center justify-center gap-2 px-4 py-2 rounded-xl font-semibold text-sm transition-all flex-1 md:flex-none ${plansSaved ? 'bg-emerald-500 text-white' : 'bg-orange-500 hover:bg-orange-400 text-white shadow-lg shadow-orange-500/25'}`}>
                                {plansSaved ? <><CheckCircle className="w-4 h-4" /> Published!</> : <><Save className="w-4 h-4" /> Save & Publish</>}
                            </button>
                        </div>
                    </div>

                    {/* Live preview badge */}
                    <div className="mb-4 p-3 bg-blue-500/5 border border-blue-500/20 rounded-xl flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-blue-400 animate-pulse" />
                        <p className="text-blue-400 text-xs font-medium">
                            Changes are saved locally and reflected on the landing page instantly after clicking "Save & Publish".
                        </p>
                    </div>

                    <div className="space-y-4">
                        {plans.map((plan, i) => (
                            <PlanCard
                                key={plan.id}
                                plan={plan}
                                onChange={(updated) => updatePlan(i, updated)}
                                onDelete={() => deletePlan(i)}
                                isOnly={plans.length === 1}
                            />
                        ))}
                    </div>
                </div>

                {/* ══ GENERAL SETTINGS ══════════════════════════════════ */}
                <Section icon={Globe} title="General Settings">
                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-300 mb-1.5">Platform Name</label>
                            <input value={settings.platformName} onChange={e => setSettings(p => ({ ...p, platformName: e.target.value }))} className={inputCls} />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-300 mb-1.5">Support Email</label>
                            <input value={settings.supportEmail} onChange={e => setSettings(p => ({ ...p, supportEmail: e.target.value }))} className={inputCls} />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-300 mb-1.5">Trial Duration (days)</label>
                            <input type="number" value={settings.trialDays} onChange={e => setSettings(p => ({ ...p, trialDays: Number(e.target.value) }))}
                                min={1} max={90} className={inputCls} />
                        </div>
                    </div>
                </Section>

                {/* ══ ACCESS CONTROL ════════════════════════════════════ */}
                <Section icon={Shield} title="Access Control">
                    <Toggle label="Maintenance Mode" desc="Temporarily disable all pump portals for maintenance" value={settings.maintenanceMode} onChange={() => toggle('maintenanceMode')} />
                    <Toggle label="New Registrations" desc="Allow new pump owners to register on the platform" value={settings.newRegistrations} onChange={() => toggle('newRegistrations')} />
                    <Toggle label="Auto-suspend after trial" desc="Automatically suspend pumps when trial period expires" value={settings.autoSuspendTrials} onChange={() => toggle('autoSuspendTrials')} />
                </Section>

                {/* ══ NOTIFICATIONS ════════════════════════════════════ */}
                <Section icon={Bell} title="Notifications">
                    <Toggle label="Email Notifications" desc="Send email alerts for platform events and anomalies" value={settings.emailNotifications} onChange={() => toggle('emailNotifications')} />
                    <Toggle label="SMS Alerts" desc="Send SMS for critical events like suspension and payment failure" value={settings.smsAlerts} onChange={() => toggle('smsAlerts')} />
                </Section>

                {/* ══ DATA & BACKUP ═════════════════════════════════════ */}
                <Section icon={Database} title="Data & Backup">
                    <div className="space-y-3">
                        {[
                            { label: 'Last Backup', value: '2026-05-25 03:00 AM', color: 'text-emerald-400' },
                            { label: 'Backup Frequency', value: 'Daily at 3:00 AM', color: 'text-slate-300' },
                            { label: 'Retention Period', value: '30 days', color: 'text-slate-300' },
                            { label: 'Database Size', value: '42.3 MB', color: 'text-slate-300' },
                        ].map(item => (
                            <div key={item.label} className="flex justify-between py-2 border-b border-slate-800/50 last:border-0">
                                <span className="text-slate-400 text-sm">{item.label}</span>
                                <span className={`text-sm font-medium ${item.color}`}>{item.value}</span>
                            </div>
                        ))}
                        <button className="mt-3 w-full py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-sm font-medium transition-colors border border-slate-700">
                            Trigger Manual Backup
                        </button>
                    </div>
                </Section>
            </div>
        </div>
    );
}
