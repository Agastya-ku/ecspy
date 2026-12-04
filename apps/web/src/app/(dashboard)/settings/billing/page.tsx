"use client";

import { useState } from 'react';
import { 
  CreditCard, CheckCircle2, Zap, Package, Link as LinkIcon, Download, 
  Settings2, ChevronRight, Activity, Bell, FileText, Database, Shield,
  ArrowRight, ExternalLink, Users
} from 'lucide-react';

export default function BillingPage() {
  const [loadingPriceId, setLoadingPriceId] = useState<string | null>(null);
  const [isYearly, setIsYearly] = useState(false);

  const PRICING = {
    free: 0,
    starter: 999,
    professional: 2999,
    business: 7999,
    enterprise: null,
  };

  const formatINR = (amount: number) => {
    return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(amount);
  };

  // Keep existing logic
  const currentPlanId = 'professional';
  const plans = [
    {
      id: 'free_trial',
      name: '7-Day Free Trial',
      monthlyPrice: 'Free for 7 Days',
      yearlyPrice: 'Free for 7 Days',
      features: ['500 Products', '2,000 Competitor URLs', 'Scan every 6 hours', 'AI Insights', 'Stock Monitoring'],
      limits: 'Professional Limits',
      priceIdMonthly: null,
      priceIdYearly: null,
    },
    {
      id: 'starter',
      name: 'Starter',
      monthlyPrice: PRICING.starter,
      yearlyPrice: Math.floor(PRICING.starter * 0.8), // Save 20%
      features: ['100 Products', '500 Competitor URLs', 'Scan every 12 hours', 'Email Alerts', 'Export CSV'],
      limits: 'Standard Limits',
      priceIdMonthly: 'price_starter_monthly_mock',
      priceIdYearly: 'price_starter_yearly_mock',
    },
    {
      id: 'professional',
      name: 'Professional',
      monthlyPrice: PRICING.professional,
      yearlyPrice: Math.floor(PRICING.professional * 0.8), // Save 20%
      features: ['500 Products', '2,000 Competitor URLs', 'Scan every 6 hours', 'AI Insights', 'Stock Monitoring', 'Dynamic Pricing Suggestions'],
      limits: 'High Limits',
      priceIdMonthly: 'price_pro_monthly_mock',
      priceIdYearly: 'price_pro_yearly_mock',
    },
    {
      id: 'business',
      name: 'Business',
      monthlyPrice: PRICING.business,
      yearlyPrice: Math.floor(PRICING.business * 0.8), // Save 20%
      features: ['Unlimited Products', 'Unlimited Competitors', 'Hourly Scan', 'AI Recommendations', 'Team Members', 'API Access', 'Priority Support'],
      limits: 'Business Limits',
      priceIdMonthly: 'price_biz_monthly_mock',
      priceIdYearly: 'price_biz_yearly_mock',
    },
    {
      id: 'enterprise',
      name: 'Enterprise',
      monthlyPrice: 'Custom Pricing',
      yearlyPrice: 'Custom Pricing',
      features: ['Unlimited Everything', 'Dedicated Infrastructure', 'Dedicated Support', 'Custom Integrations'],
      limits: 'Unlimited',
      priceIdMonthly: 'contact_sales',
      priceIdYearly: 'contact_sales',
    }
  ];

  const handleCheckout = async (planId: string, priceId: string | null) => {
    if (!priceId) return; 
    if (priceId === 'contact_sales') {
      window.dispatchEvent(new Event('open-contact-sales'));
      return;
    }
    setLoadingPriceId(priceId);
    try {
      const res = await fetch('/api/billing/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ planId, priceId, isYearly })
      });
      const data = await res.json();
      if (data.url) {
        window.location.href = data.url;
      } else {
        alert(data.error || 'Failed to initialize checkout');
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingPriceId(null);
    }
  };

  // MOCK DATA FOR SECTIONS
  const usageStats = {
    products: { current: 42, max: 500, percent: 8.4 },
    competitors: { current: 185, max: 1000, percent: 18.5 },
    aiReports: { current: 12, max: 50, percent: 24 },
    apiRequests: { current: 12350, max: 50000, percent: 24.7 },
    storage: { current: 1.2, max: 5, percent: 24, unit: 'GB' },
    notifications: { current: 850, max: 5000, percent: 17 }
  };

  const invoices = [
    { id: 'INV-2026-06', date: 'Jun 01, 2026', amount: '₹2,999.00', status: 'Paid', method: '•••• 4242' },
    { id: 'INV-2026-05', date: 'May 01, 2026', amount: '₹2,999.00', status: 'Paid', method: '•••• 4242' },
    { id: 'INV-2026-04', date: 'Apr 01, 2026', amount: '₹2,999.00', status: 'Paid', method: '•••• 4242' },
    { id: 'INV-2026-03', date: 'Mar 01, 2026', amount: '₹999.00', status: 'Paid', method: '•••• 4242' },
  ];

  return (
    <div className="max-w-6xl mx-auto space-y-12 pb-24">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Billing & Usage</h1>
        <p className="text-muted-foreground mt-2 text-lg">Manage your subscription, monitor usage, and update payment details.</p>
      </div>

      {/* SECTION 1: CURRENT SUBSCRIPTION */}
      <section>
        <div className="bg-gradient-to-br from-card to-card/50 border shadow-sm rounded-2xl p-8 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full blur-3xl -mr-20 -mt-20"></div>
          
          <div className="flex flex-col lg:flex-row justify-between gap-8 relative z-10">
            <div className="space-y-6 flex-1">
              <div>
                <div className="flex items-center gap-3 mb-2">
                  <h2 className="text-2xl font-bold">Professional Plan</h2>
                  <span className="bg-green-100 text-green-700 text-xs font-bold px-2.5 py-1 rounded-full uppercase tracking-wider">Active</span>
                </div>
                <p className="text-muted-foreground">Your subscription renews on <span className="font-semibold text-foreground">July 01, 2026</span>.</p>
              </div>

              <div className="flex items-end gap-2">
                <span className="text-5xl font-black tracking-tight">{formatINR(PRICING.professional)}</span>
                <span className="text-muted-foreground font-medium mb-1">/ month</span>
              </div>

              <div className="flex gap-3 pt-2">
                <button className="bg-primary text-primary-foreground font-semibold px-5 py-2.5 rounded-lg shadow-sm hover:bg-primary/90 transition-colors">
                  Manage Subscription
                </button>
                <button className="bg-secondary text-secondary-foreground font-semibold px-5 py-2.5 rounded-lg hover:bg-secondary/80 transition-colors">
                  Cancel Plan
                </button>
              </div>
            </div>

            <div className="flex-1 space-y-5 lg:pl-8 lg:border-l lg:border-border/50">
              <h3 className="text-sm font-bold text-muted-foreground uppercase tracking-wider mb-2">Usage This Cycle</h3>
              
              <div>
                <div className="flex justify-between text-sm font-medium mb-1.5">
                  <span>Products Tracked</span>
                  <span className="text-muted-foreground">{usageStats.products.current} / {usageStats.products.max}</span>
                </div>
                <div className="h-2.5 w-full bg-muted rounded-full overflow-hidden">
                  <div className="h-full bg-primary rounded-full" style={{ width: `${usageStats.products.percent}%` }}></div>
                </div>
              </div>

              <div>
                <div className="flex justify-between text-sm font-medium mb-1.5">
                  <span>Competitor Links</span>
                  <span className="text-muted-foreground">{usageStats.competitors.current} / {usageStats.competitors.max}</span>
                </div>
                <div className="h-2.5 w-full bg-muted rounded-full overflow-hidden">
                  <div className="h-full bg-blue-500 rounded-full" style={{ width: `${usageStats.competitors.percent}%` }}></div>
                </div>
              </div>

              <div>
                <div className="flex justify-between text-sm font-medium mb-1.5">
                  <span>API Requests</span>
                  <span className="text-muted-foreground">12.3k / 50k</span>
                </div>
                <div className="h-2.5 w-full bg-muted rounded-full overflow-hidden">
                  <div className="h-full bg-purple-500 rounded-full" style={{ width: `${usageStats.apiRequests.percent}%` }}></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2: SUBSCRIPTION PLANS */}
      <section className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold">Available Plans</h2>
            <p className="text-sm text-muted-foreground mt-1">Upgrade or downgrade your subscription at any time.</p>
          </div>
          
          <div className="flex items-center bg-muted/50 p-1 rounded-lg self-start sm:self-auto border">
            <button 
              className={`px-5 py-1.5 rounded-md text-sm font-semibold transition-colors ${!isYearly ? 'bg-background shadow-sm text-foreground' : 'text-muted-foreground hover:text-foreground'}`}
              onClick={() => setIsYearly(false)}
            >
              Monthly
            </button>
            <button 
              className={`px-5 py-1.5 rounded-md text-sm font-semibold transition-colors flex items-center gap-2 ${isYearly ? 'bg-background shadow-sm text-foreground' : 'text-muted-foreground hover:text-foreground'}`}
              onClick={() => setIsYearly(true)}
            >
              Yearly <span className="text-[10px] bg-green-100 text-green-700 px-1.5 py-0.5 rounded font-bold uppercase">Save 20%</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4">
          {plans.map((plan) => {
            const isCurrent = plan.id === currentPlanId;
            const priceId = isYearly ? plan.priceIdYearly : plan.priceIdMonthly;
            const price = isYearly ? plan.yearlyPrice : plan.monthlyPrice;
            const isProcessing = loadingPriceId === priceId;

            return (
              <div key={plan.id} className={`bg-card border rounded-2xl flex flex-col relative transition-all duration-200 hover:shadow-md ${isCurrent ? 'ring-2 ring-primary border-primary shadow-sm bg-primary/[0.02]' : ''}`}>
                {isCurrent && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-primary text-primary-foreground text-[10px] font-bold uppercase tracking-wider px-3 py-1 rounded-full shadow-sm">
                    Current Plan
                  </div>
                )}
                
                <div className="p-5 border-b border-border/50">
                  <h3 className="font-bold text-lg mb-1">{plan.name}</h3>
                  <div className="flex items-baseline gap-1">
                    {typeof price === 'number' ? (
                      <div className="flex flex-col">
                        <div className="flex items-baseline gap-1">
                          <span className="text-3xl font-black">{formatINR(price)}</span>
                          <span className="text-xs text-muted-foreground font-medium">/mo</span>
                        </div>
                        {isYearly && price > 0 && <span className="text-[10px] text-muted-foreground font-medium">billed yearly</span>}
                      </div>
                    ) : (
                      <span className="text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-gray-900 to-gray-500">{price}</span>
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground mt-2 font-medium">{plan.limits}</p>
                </div>
                
                <div className="p-5 flex-1 flex flex-col">
                  <ul className="space-y-3 mb-6 flex-1">
                    {plan.features.map((feature, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
                        <CheckCircle2 className="w-4 h-4 text-primary shrink-0 mt-0.5 opacity-80" />
                        <span className="leading-snug">{feature}</span>
                      </li>
                    ))}
                  </ul>

                  <button 
                    onClick={() => handleCheckout(plan.id, priceId)}
                    disabled={isCurrent || isProcessing || plan.id === 'free_trial'}
                    className={`w-full py-2.5 rounded-lg text-sm font-semibold transition-all flex items-center justify-center ${
                      isCurrent 
                        ? 'bg-muted/50 text-foreground cursor-default border border-transparent'
                        : plan.id === 'enterprise'
                          ? 'bg-zinc-900 text-white hover:bg-zinc-800'
                          : (plan.id === 'free_trial' ? 'bg-muted/50 text-muted-foreground cursor-not-allowed border border-transparent' : 'bg-secondary text-secondary-foreground hover:bg-secondary/80 border')
                    }`}
                  >
                    {isProcessing ? 'Processing...' : isCurrent ? '✓ Current Plan' : plan.id === 'enterprise' ? 'Contact Sales' : (plan.id === 'free_trial' ? 'Start Free Trial' : 'Upgrade')}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* SECTION 6: USAGE ANALYTICS */}
      <section className="space-y-6 pt-6">
        <div>
          <h2 className="text-xl font-bold">Usage & Limits</h2>
          <p className="text-sm text-muted-foreground mt-1">Detailed breakdown of your organization's resource consumption.</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div className="bg-card border rounded-xl p-5 shadow-sm">
            <div className="flex justify-between items-start mb-4">
              <div className="w-10 h-10 rounded-lg bg-blue-50 flex items-center justify-center text-blue-600">
                <Package className="w-5 h-5" />
              </div>
              <span className="text-xs font-semibold text-muted-foreground bg-muted px-2 py-1 rounded">Resets Jul 1</span>
            </div>
            <h3 className="font-semibold">Products</h3>
            <div className="flex items-end gap-2 mt-1 mb-3">
              <span className="text-2xl font-bold">{usageStats.products.current}</span>
              <span className="text-sm text-muted-foreground mb-1">/ {usageStats.products.max} tracked</span>
            </div>
            <div className="h-1.5 w-full bg-muted rounded-full overflow-hidden">
              <div className="h-full bg-blue-500 rounded-full" style={{ width: `${usageStats.products.percent}%` }}></div>
            </div>
          </div>

          <div className="bg-card border rounded-xl p-5 shadow-sm">
            <div className="flex justify-between items-start mb-4">
              <div className="w-10 h-10 rounded-lg bg-indigo-50 flex items-center justify-center text-indigo-600">
                <Users className="w-5 h-5" />
              </div>
              <span className="text-xs font-semibold text-muted-foreground bg-muted px-2 py-1 rounded">Resets Jul 1</span>
            </div>
            <h3 className="font-semibold">Competitors</h3>
            <div className="flex items-end gap-2 mt-1 mb-3">
              <span className="text-2xl font-bold">{usageStats.competitors.current}</span>
              <span className="text-sm text-muted-foreground mb-1">/ {usageStats.competitors.max} URLs</span>
            </div>
            <div className="h-1.5 w-full bg-muted rounded-full overflow-hidden">
              <div className="h-full bg-indigo-500 rounded-full" style={{ width: `${usageStats.competitors.percent}%` }}></div>
            </div>
          </div>

          <div className="bg-card border rounded-xl p-5 shadow-sm">
            <div className="flex justify-between items-start mb-4">
              <div className="w-10 h-10 rounded-lg bg-purple-50 flex items-center justify-center text-purple-600">
                <Zap className="w-5 h-5" />
              </div>
              <span className="text-xs font-semibold text-muted-foreground bg-muted px-2 py-1 rounded">Resets Jul 1</span>
            </div>
            <h3 className="font-semibold">API Requests</h3>
            <div className="flex items-end gap-2 mt-1 mb-3">
              <span className="text-2xl font-bold">12.3k</span>
              <span className="text-sm text-muted-foreground mb-1">/ 50k calls</span>
            </div>
            <div className="h-1.5 w-full bg-muted rounded-full overflow-hidden">
              <div className="h-full bg-purple-500 rounded-full" style={{ width: `${usageStats.apiRequests.percent}%` }}></div>
            </div>
          </div>

          <div className="bg-card border rounded-xl p-5 shadow-sm">
            <div className="flex justify-between items-start mb-4">
              <div className="w-10 h-10 rounded-lg bg-amber-50 flex items-center justify-center text-amber-600">
                <FileText className="w-5 h-5" />
              </div>
              <span className="text-xs font-semibold text-muted-foreground bg-muted px-2 py-1 rounded">Resets Jul 1</span>
            </div>
            <h3 className="font-semibold">AI Reports</h3>
            <div className="flex items-end gap-2 mt-1 mb-3">
              <span className="text-2xl font-bold">{usageStats.aiReports.current}</span>
              <span className="text-sm text-muted-foreground mb-1">/ {usageStats.aiReports.max} generated</span>
            </div>
            <div className="h-1.5 w-full bg-muted rounded-full overflow-hidden">
              <div className="h-full bg-amber-500 rounded-full" style={{ width: `${usageStats.aiReports.percent}%` }}></div>
            </div>
          </div>

          <div className="bg-card border rounded-xl p-5 shadow-sm">
            <div className="flex justify-between items-start mb-4">
              <div className="w-10 h-10 rounded-lg bg-emerald-50 flex items-center justify-center text-emerald-600">
                <Bell className="w-5 h-5" />
              </div>
              <span className="text-xs font-semibold text-muted-foreground bg-muted px-2 py-1 rounded">Resets Jul 1</span>
            </div>
            <h3 className="font-semibold">Notifications</h3>
            <div className="flex items-end gap-2 mt-1 mb-3">
              <span className="text-2xl font-bold">{usageStats.notifications.current}</span>
              <span className="text-sm text-muted-foreground mb-1">/ {usageStats.notifications.max} sent</span>
            </div>
            <div className="h-1.5 w-full bg-muted rounded-full overflow-hidden">
              <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${usageStats.notifications.percent}%` }}></div>
            </div>
          </div>

          <div className="bg-card border rounded-xl p-5 shadow-sm">
            <div className="flex justify-between items-start mb-4">
              <div className="w-10 h-10 rounded-lg bg-slate-100 flex items-center justify-center text-slate-600">
                <Database className="w-5 h-5" />
              </div>
            </div>
            <h3 className="font-semibold">Storage</h3>
            <div className="flex items-end gap-2 mt-1 mb-3">
              <span className="text-2xl font-bold">{usageStats.storage.current}</span>
              <span className="text-sm text-muted-foreground mb-1">/ {usageStats.storage.max} GB</span>
            </div>
            <div className="h-1.5 w-full bg-muted rounded-full overflow-hidden">
              <div className="h-full bg-slate-500 rounded-full" style={{ width: `${usageStats.storage.percent}%` }}></div>
            </div>
          </div>
        </div>
      </section>

      {/* TWO COLUMNS: PAYMENT METHOD & BILLING SETTINGS */}
      <div className="grid md:grid-cols-2 gap-8 pt-6">
        {/* SECTION 4: PAYMENT METHOD */}
        <section className="space-y-4">
          <div>
            <h2 className="text-xl font-bold">Payment Method</h2>
            <p className="text-sm text-muted-foreground mt-1">Manage your cards and billing information.</p>
          </div>
          
          <div className="bg-card border rounded-xl p-6 shadow-sm space-y-6">
            <div className="flex items-center gap-4 p-4 border rounded-lg bg-muted/20">
              <div className="w-16 h-10 bg-white border rounded shadow-sm flex items-center justify-center">
                <svg viewBox="0 0 38 24" className="w-8 h-auto" xmlns="http://www.w3.org/2000/svg" role="img" aria-labelledby="pi-visa"><path opacity=".07" d="M35 0H3C1.3 0 0 1.3 0 3v18c0 1.7 1.4 3 3 3h32c1.7 0 3-1.3 3-3V3c0-1.7-1.4-3-3-3z"/><path fill="#fff" d="M35 1c1.1 0 2 .9 2 2v18c0 1.1-.9 2-2 2H3c-1.1 0-2-.9-2-2V3c0-1.1.9-2 2-2h32"/><path d="M28.3 4h-4.3c-.6 0-1.1.3-1.3.9L18 19.8h4.7l.9-2.7h5.8l.5 2.7h4.3L28.3 4zm-3 11l1.6-4.6c0-.1.1-.2.2-.3l1 3.2-2.8 1.7zm-14.2-11H6.6l-3.3 15.8h4.5l3.3-15.8zm11 0h-4.3l-3.4 15.8h4.4l3.3-15.8zM24 4h-4.4c-.6 0-1.1.3-1.3.9l-4.7 14.9h4.7l1-2.7h5.8l.5 2.7H30L24 4z" fill="#1434CB"/></svg>
              </div>
              <div className="flex-1">
                <p className="font-semibold">Visa ending in 4242</p>
                <p className="text-sm text-muted-foreground">Expires 12/28</p>
              </div>
              <span className="text-xs font-bold bg-primary/10 text-primary px-2 py-1 rounded">Default</span>
            </div>

            <div className="space-y-1 text-sm">
              <p className="font-medium">Billing Address</p>
              <p className="text-muted-foreground">123 Market St, Suite 400</p>
              <p className="text-muted-foreground">San Francisco, CA 94105, United States</p>
            </div>

            <div className="flex gap-3 pt-2">
              <button className="flex-1 bg-secondary text-secondary-foreground font-semibold py-2 rounded-lg hover:bg-secondary/80 transition-colors">
                Update Card
              </button>
              <button className="flex-1 bg-background border font-semibold py-2 rounded-lg hover:bg-muted transition-colors flex items-center justify-center gap-2">
                Stripe Portal <ExternalLink className="w-3 h-3" />
              </button>
            </div>
          </div>
        </section>

        {/* SECTION 8: BILLING SETTINGS */}
        <section className="space-y-4">
          <div>
            <h2 className="text-xl font-bold">Billing Settings</h2>
            <p className="text-sm text-muted-foreground mt-1">Configure invoices and tax information.</p>
          </div>

          <div className="bg-card border rounded-xl p-6 shadow-sm space-y-5">
            <div className="flex justify-between items-center">
              <div>
                <p className="font-semibold text-sm">Auto-renew Subscription</p>
                <p className="text-xs text-muted-foreground">Automatically charge payment method</p>
              </div>
              <div className="w-10 h-5 bg-primary rounded-full relative cursor-pointer">
                <div className="w-4 h-4 bg-white rounded-full absolute right-0.5 top-0.5 shadow-sm"></div>
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-sm font-semibold">Billing Email</label>
              <input type="email" value="finance@acmecorp.com" readOnly className="w-full text-sm p-2 border rounded-md bg-muted/30 focus:outline-none" />
            </div>

            <div className="space-y-1">
              <label className="text-sm font-semibold">Tax ID / VAT Number</label>
              <input type="text" placeholder="Optional" className="w-full text-sm p-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-primary/50" />
            </div>

            <div className="space-y-1">
              <label className="text-sm font-semibold">Currency</label>
              <select className="w-full text-sm p-2 border rounded-md bg-background focus:outline-none focus:ring-2 focus:ring-primary/50">
                <option>INR - Indian Rupee</option>
                <option>USD - US Dollar</option>
                <option>EUR - Euro</option>
                <option>GBP - British Pound</option>
              </select>
            </div>
          </div>
        </section>
      </div>

      {/* SECTION 3: BILLING HISTORY */}
      <section className="space-y-4 pt-6">
        <div>
          <h2 className="text-xl font-bold">Billing History</h2>
          <p className="text-sm text-muted-foreground mt-1">View and download your previous invoices.</p>
        </div>

        <div className="bg-card border rounded-xl overflow-hidden shadow-sm">
          <table className="w-full text-left text-sm">
            <thead className="bg-muted/50 border-b">
              <tr>
                <th className="py-3 px-6 font-semibold">Invoice</th>
                <th className="py-3 px-6 font-semibold">Date</th>
                <th className="py-3 px-6 font-semibold">Amount</th>
                <th className="py-3 px-6 font-semibold">Status</th>
                <th className="py-3 px-6 font-semibold">Method</th>
                <th className="py-3 px-6 font-semibold text-right">Receipt</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {invoices.map((inv, i) => (
                <tr key={i} className="hover:bg-muted/20 transition-colors">
                  <td className="py-4 px-6 font-medium">{inv.id}</td>
                  <td className="py-4 px-6 text-muted-foreground">{inv.date}</td>
                  <td className="py-4 px-6">{inv.amount}</td>
                  <td className="py-4 px-6">
                    <span className="inline-flex items-center gap-1.5 bg-green-100 text-green-700 px-2.5 py-0.5 rounded-full text-xs font-semibold uppercase">
                      <CheckCircle2 className="w-3 h-3" /> {inv.status}
                    </span>
                  </td>
                  <td className="py-4 px-6 text-muted-foreground">{inv.method}</td>
                  <td className="py-4 px-6 text-right">
                    <button className="text-primary hover:text-primary/80 transition-colors inline-flex items-center gap-1 font-medium">
                      <Download className="w-4 h-4" /> PDF
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="py-3 px-6 border-t bg-muted/10 flex justify-center">
            <button className="text-sm font-medium text-muted-foreground hover:text-foreground">View More</button>
          </div>
        </div>
      </section>

      {/* SECTION 7: PLAN COMPARISON */}
      <section className="space-y-6 pt-6">
        <div className="text-center max-w-2xl mx-auto">
          <h2 className="text-2xl font-bold">Compare Features</h2>
          <p className="text-muted-foreground mt-2">Find the perfect plan for your retail tracking needs.</p>
        </div>

        <div className="overflow-x-auto border rounded-xl shadow-sm bg-card">
          <table className="w-full text-sm text-left">
            <thead className="bg-muted/30 border-b">
              <tr>
                <th className="py-4 px-6 font-semibold w-1/4">Feature</th>
                <th className="py-4 px-6 font-semibold text-center w-1/5">Starter</th>
                <th className="py-4 px-6 font-semibold text-center w-1/5 bg-primary/[0.03] border-x border-primary/20">Professional <span className="text-[10px] bg-primary text-primary-foreground px-1.5 py-0.5 rounded uppercase ml-1">Current</span></th>
                <th className="py-4 px-6 font-semibold text-center w-1/5">Business</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {[
                { name: 'Products Tracked', s: '50', p: '500', b: '5,000' },
                { name: 'Competitors URLs', s: '100', p: '1,000', b: '10,000' },
                { name: 'Scan Frequency', s: 'Daily', p: 'Hourly', b: 'Real-time' },
                { name: 'AI Executive Reports', s: '4 / month', p: '50 / month', b: 'Unlimited' },
                { name: 'Dynamic Pricing API', s: '-', p: 'Included', b: 'Included' },
                { name: 'Team Members', s: '1', p: '5', b: 'Unlimited' },
              ].map((row, i) => (
                <tr key={i} className="hover:bg-muted/10">
                  <td className="py-4 px-6 font-medium">{row.name}</td>
                  <td className="py-4 px-6 text-center text-muted-foreground">{row.s}</td>
                  <td className="py-4 px-6 text-center font-semibold bg-primary/[0.01] border-x border-primary/10">{row.p}</td>
                  <td className="py-4 px-6 text-center text-muted-foreground">{row.b}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* SECTION 5: ENTERPRISE BANNER */}
      <section className="pt-6">
        <div className="bg-zinc-950 text-white rounded-2xl p-8 md:p-12 relative overflow-hidden shadow-xl">
          <div className="absolute right-0 top-0 w-1/2 h-full bg-gradient-to-l from-blue-600/20 to-transparent"></div>
          <div className="relative z-10 max-w-2xl">
            <div className="flex items-center gap-2 text-blue-400 font-bold tracking-wider uppercase text-xs mb-4">
              <Shield className="w-4 h-4" /> Enterprise Grade
            </div>
            <h2 className="text-3xl md:text-4xl font-black mb-4 tracking-tight">Need More Volume?</h2>
            <p className="text-zinc-400 text-lg mb-8 leading-relaxed">
              Upgrade to ECSpy Enterprise for unlimited tracking scale, dedicated infrastructure, custom Shopify/Magento integrations, and a dedicated technical account manager.
            </p>
            
            <div className="grid sm:grid-cols-2 gap-4 mb-8">
              {['Unlimited Competitors', 'Dedicated Infrastructure', 'Custom Integrations', 'Priority 24/7 Support'].map((feat, i) => (
                <div key={i} className="flex items-center gap-2 text-sm font-medium text-zinc-300">
                  <CheckCircle2 className="w-4 h-4 text-blue-500" /> {feat}
                </div>
              ))}
            </div>

            <button 
              onClick={() => window.dispatchEvent(new Event('open-contact-sales'))}
              className="bg-white text-zinc-950 font-bold px-6 py-3 rounded-lg hover:bg-zinc-200 transition-colors flex items-center gap-2"
            >
              Contact Sales <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>

    </div>
  );
}
