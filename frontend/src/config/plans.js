// Centralized plans and pricing configuration

const DEFAULT_PLANS = [
    {
        id: 'Starter', // Keep casing aligned with backend role/plan name
        name: 'Starter',
        price: '999',
        period: '/mo',
        desc: 'Perfect for small pumps getting started.',
        features: ['2 staff accounts', '100 customers', 'Basic analytics', 'Transaction management', 'Loyalty program', 'Email support'],
        cta: 'Get Started',
        popular: false,
    },
    {
        id: 'Standard',
        name: 'Standard',
        price: '2,499',
        period: '/mo',
        desc: 'The most popular plan for growing pumps.',
        features: ['10 staff accounts', '500 customers', 'Full analytics & reports', 'Promotion engine', 'Customer feedback', 'Priority email support'],
        cta: 'Start Free Trial',
        popular: true,
    },
    {
        id: 'Enterprise',
        name: 'Enterprise',
        price: '4,999',
        period: '/mo',
        desc: 'For high-volume pumps that need it all.',
        features: ['Unlimited staff', 'Unlimited customers', 'Advanced analytics + exports', 'Custom promotions', 'Dedicated account manager', '24/7 priority support'],
        cta: 'Contact Sales',
        popular: false,
    },
];

/**
 * Load all plans, prioritizing localStorage (updated by Super Admin in UI)
 * and falling back to default values.
 */
export const loadPlans = () => {
    try {
        const saved = localStorage.getItem('fuelsync_plans');
        if (saved) {
            const parsed = JSON.parse(saved);
            // Ensure the plan IDs are properly capitalized to match backend expectations ('Starter' etc.)
            return parsed.map(plan => ({
                ...plan,
                id: plan.id.charAt(0).toUpperCase() + plan.id.slice(1).toLowerCase()
            }));
        }
        return DEFAULT_PLANS;
    } catch {
        return DEFAULT_PLANS;
    }
};

/**
 * Get plan details by ID (e.g. 'Starter', 'Standard', 'Enterprise')
 */
export const getPlanDetails = (planId) => {
    const plans = loadPlans();
    return plans.find(p => p.id.toLowerCase() === planId.toLowerCase()) || 
           DEFAULT_PLANS.find(p => p.id.toLowerCase() === planId.toLowerCase());
};

/**
 * Get numerical price of a plan for calculations (ignores commas)
 */
export const getPlanPrice = (planId, defaultFallback = 0) => {
    const plan = getPlanDetails(planId);
    if (!plan) return defaultFallback;
    // Strip out currency symbols and commas, then parse to number
    const priceStr = String(plan.price).replace(/[^0-9]/g, '');
    const parsed = parseInt(priceStr, 10);
    return isNaN(parsed) ? defaultFallback : parsed;
};
