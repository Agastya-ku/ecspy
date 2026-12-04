import { SubscriptionService, PlanName } from "@/lib/services/subscription.service";
import { upgradePlan, manageSubscription, cancelSubscription } from "./actions";

export default async function BillingPage() {
  const currentSub = await SubscriptionService.getCurrentSubscription();
  const currentPlan = (currentSub.plan_name as PlanName) || "7-Day Free Trial";

  const plans = [
    {
      name: "7-Day Free Trial",
      price: "Free for 7 Days",
      features: [
        "500 Products",
        "2,000 Competitor URLs",
        "Scan every 6 hours",
        "AI Insights",
        "Stock Monitoring"
      ]
    },
    {
      name: "Starter",
      price: "₹999",
      features: [
        "100 Products",
        "500 Competitor URLs",
        "Scan every 12 hours",
        "Email Alerts",
        "Export CSV"
      ]
    },
    {
      name: "Pro",
      price: "₹2999",
      features: [
        "500 Products",
        "2,000 Competitor URLs",
        "Scan every 6 hours",
        "AI Insights",
        "Stock Monitoring",
        "Dynamic Pricing Suggestions"
      ]
    },
    {
      name: "Business",
      price: "₹7999",
      features: [
        "Unlimited Products",
        "Unlimited Competitors",
        "Scan every hour",
        "AI Recommendations",
        "Team Members",
        "API Access",
        "Priority Support"
      ]
    },
    {
      name: "Enterprise",
      price: "Custom",
      features: [
        "Unlimited Everything",
        "Dedicated Infrastructure",
        "Dedicated Support",
        "Custom Integrations"
      ]
    }
  ];

  return (
    <div className="max-w-6xl space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Billing & Plans</h1>
        <p className="text-muted-foreground mt-2">Manage your subscription and payment methods.</p>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
         {/* LEFT CARD */}
         <div className="rounded-xl border bg-card text-card-foreground shadow-sm p-6 relative overflow-hidden flex flex-col justify-between">
            <div className="absolute top-0 right-0 bg-primary text-primary-foreground text-xs font-bold px-3 py-1 rounded-bl-lg">Current Plan</div>
            <div>
              <h3 className="font-semibold text-xl">{currentPlan}{currentPlan !== '7-Day Free Trial' ? ' Plan' : ''}</h3>
              <p className="text-4xl font-bold mt-4">
                {plans.find(p => p.name === currentPlan)?.price}
                {currentPlan !== '7-Day Free Trial' && currentPlan !== 'Enterprise' && <span className="text-base text-muted-foreground font-normal"> / month</span>}
              </p>
              
              <ul className="mt-6 space-y-3 text-sm text-muted-foreground">
                 {plans.find(p => p.name === currentPlan)?.features.map((feature, i) => (
                   <li key={i} className="flex items-center gap-2">
                     <span className="text-green-500 font-bold">✓</span> {feature}
                   </li>
                 ))}
              </ul>
            </div>
            
            <div className="mt-8 flex gap-3">
               <form action={manageSubscription} className="w-full">
                 <button className="w-full bg-secondary text-secondary-foreground px-4 py-2 rounded-md hover:bg-secondary/90 text-sm font-medium transition-colors">
                   Manage Subscription
                 </button>
               </form>
               <form action={cancelSubscription}>
                 <button className="w-full bg-destructive text-destructive-foreground px-4 py-2 rounded-md hover:bg-destructive/90 text-sm font-medium transition-colors">
                   Cancel
                 </button>
               </form>
            </div>
         </div>

         {/* RIGHT CARD */}
         <div className="rounded-xl border border-dashed bg-transparent p-6 flex flex-col items-center justify-center text-center">
            <h3 className="font-semibold text-xl">Need more volume?</h3>
            <p className="text-sm text-muted-foreground mt-2 mb-6 max-w-sm">
               Upgrade to Enterprise for unlimited competitor tracking, custom scan intervals, and dedicated infrastructure.
            </p>
            <form action={upgradePlan}>
              <input type="hidden" name="planName" value="Enterprise" />
              <button className="bg-primary text-primary-foreground px-6 py-2 rounded-md hover:bg-primary/90 text-sm font-medium transition-colors">
                 Contact Sales
              </button>
            </form>
         </div>
      </div>

      <div className="pt-8">
        <h2 className="text-2xl font-bold mb-6">Subscription Plans</h2>
        <div className="grid md:grid-cols-3 lg:grid-cols-5 gap-4">
          {plans.map((plan) => (
            <div key={plan.name} className={`rounded-xl border bg-card p-6 flex flex-col ${currentPlan === plan.name ? 'ring-2 ring-primary border-primary' : ''}`}>
              <h3 className="font-semibold text-lg">{plan.name}</h3>
              <p className="text-2xl font-bold mt-2">{plan.price}{plan.name !== "7-Day Free Trial" && plan.name !== "Enterprise" && <span className="text-sm text-muted-foreground font-normal">/mo</span>}</p>
              <ul className="mt-6 mb-8 space-y-3 text-sm text-muted-foreground flex-1">
                {plan.features.map((feature, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="text-primary font-bold mt-0.5">•</span> {feature}
                  </li>
                ))}
              </ul>
              
              {plan.name === 'Enterprise' ? (
                <button 
                  onClick={() => window.dispatchEvent(new Event('open-contact-sales'))}
                  className="w-full py-2 rounded-md text-sm font-medium transition-colors bg-secondary text-secondary-foreground hover:bg-secondary/80 border"
                >
                  Contact Sales
                </button>
              ) : (
                <form action={upgradePlan} className="mt-auto">
                  <input type="hidden" name="planName" value={plan.name} />
                  <button 
                    disabled={currentPlan === plan.name || plan.name === '7-Day Free Trial'}
                    className={`w-full py-2 rounded-md text-sm font-medium transition-colors ${
                      currentPlan === plan.name 
                        ? 'bg-muted text-muted-foreground cursor-not-allowed' 
                        : (plan.name === '7-Day Free Trial' ? 'bg-muted text-muted-foreground cursor-not-allowed' : 'bg-primary text-primary-foreground hover:bg-primary/90')
                    }`}
                  >
                    {currentPlan === plan.name ? 'Current Plan' : (plan.name === '7-Day Free Trial' ? 'Start Free Trial' : 'Upgrade')}
                  </button>
                </form>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
