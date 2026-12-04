"use client";

import { 
  Lock, 
  Sparkles, 
  LineChart, 
  TrendingUp, 
  Target, 
  Zap, 
  Clock, 
  CheckCircle2, 
  Brain, 
  AlertCircle 
} from "lucide-react";

export default function PricingPage() {
  return (
    <div className="space-y-16 pb-24 max-w-6xl mx-auto animate-in fade-in duration-500">
      
      {/* HERO SECTION */}
      <section className="text-center space-y-6 pt-12 pb-8">
        <div className="flex justify-center items-center gap-3 mb-6">
          <span className="bg-primary/10 text-primary px-4 py-1.5 rounded-full text-sm font-bold tracking-wide uppercase border border-primary/20 shadow-sm flex items-center gap-2">
            <Lock className="w-4 h-4" /> Coming Soon
          </span>
          <span className="bg-muted text-muted-foreground px-4 py-1.5 rounded-full text-sm font-semibold border">
            Launching in a future update
          </span>
        </div>
        
        <h1 className="text-4xl md:text-5xl font-black tracking-tight text-foreground flex items-center justify-center gap-4">
          <span className="text-5xl">🚀</span> AI Dynamic Pricing
        </h1>
        
        <p className="text-lg md:text-xl text-muted-foreground max-w-3xl mx-auto leading-relaxed">
          ECSpy AI will analyze competitor prices, stock availability, historical trends and market movements to recommend the most profitable pricing strategy.
        </p>
      </section>

      {/* FEATURE PREVIEW GRID */}
      <section className="relative">
        {/* Decorative background glow */}
        <div className="absolute inset-0 bg-gradient-to-b from-primary/5 via-transparent to-transparent blur-3xl -z-10 rounded-[3rem]" />
        
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          
          {/* Card 1: AI Price Recommendation */}
          <div className="bg-card border rounded-2xl p-6 shadow-sm relative overflow-hidden group opacity-90 grayscale-[0.2]">
            <div className="absolute top-4 right-4 flex items-center gap-1.5 bg-background/80 backdrop-blur-sm border px-2.5 py-1 rounded-md text-xs font-bold text-muted-foreground">
              <Lock className="w-3 h-3" /> Coming Soon
            </div>
            <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
              <Sparkles className="w-5 h-5 text-primary" />
            </div>
            <h3 className="font-bold text-lg mb-4">AI Price Recommendation</h3>
            
            <div className="space-y-4">
              <div className="flex justify-between items-center pb-4 border-b">
                <span className="text-sm text-muted-foreground">Current Price</span>
                <span className="font-bold text-lg">₹1,249</span>
              </div>
              <div className="flex justify-between items-center pb-4 border-b">
                <span className="text-sm font-semibold text-primary">Recommended Price</span>
                <span className="font-black text-2xl text-primary">₹1,199</span>
              </div>
              <div>
                <span className="text-xs text-muted-foreground block mb-1">Reason</span>
                <span className="text-sm font-medium">Competitors reduced prices by 6%</span>
              </div>
              <div className="bg-green-50 text-green-700 p-3 rounded-lg border border-green-100 flex justify-between items-center">
                <span className="text-xs font-bold uppercase tracking-wider">Estimated Sales Increase</span>
                <span className="font-black">+18%</span>
              </div>
              <button disabled className="w-full mt-2 bg-muted text-muted-foreground py-2.5 rounded-lg text-sm font-bold flex items-center justify-center gap-2 cursor-not-allowed">
                <Lock className="w-4 h-4" /> Coming Soon
              </button>
            </div>
          </div>

          {/* Card 2: Best Time to Increase */}
          <div className="bg-card border rounded-2xl p-6 shadow-sm relative overflow-hidden opacity-90 grayscale-[0.2]">
            <div className="absolute top-4 right-4 flex items-center gap-1.5 bg-background/80 backdrop-blur-sm border px-2.5 py-1 rounded-md text-xs font-bold text-muted-foreground">
              <Lock className="w-3 h-3" /> Coming Soon
            </div>
            <div className="w-10 h-10 rounded-lg bg-blue-500/10 flex items-center justify-center mb-4">
              <TrendingUp className="w-5 h-5 text-blue-600" />
            </div>
            <h3 className="font-bold text-lg mb-4">Best Time to Increase Price</h3>
            
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-muted/30 p-3 rounded-lg border">
                  <span className="text-xs text-muted-foreground block mb-1">Market Demand</span>
                  <span className="font-bold text-green-600">High</span>
                </div>
                <div className="bg-muted/30 p-3 rounded-lg border">
                  <span className="text-xs text-muted-foreground block mb-1">Competition</span>
                  <span className="font-bold text-blue-600">Low</span>
                </div>
              </div>
              
              <div className="flex justify-between items-center py-4 border-y">
                <span className="text-sm font-semibold">Suggested Increase</span>
                <span className="font-black text-xl text-green-600">+₹50</span>
              </div>
              
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Confidence</span>
                <span className="font-bold">94%</span>
              </div>
              
              <div className="w-full bg-muted rounded-full h-2 overflow-hidden mt-1">
                <div className="bg-green-500 h-full w-[94%] opacity-50"></div>
              </div>
            </div>
          </div>

          {/* Card 3: Retail Intelligence Score */}
          <div className="bg-card border rounded-2xl p-6 shadow-sm relative overflow-hidden opacity-90 grayscale-[0.2]">
            <div className="absolute top-4 right-4">
              <Lock className="w-5 h-5 text-muted-foreground/50" />
            </div>
            <div className="w-10 h-10 rounded-lg bg-purple-500/10 flex items-center justify-center mb-4">
              <Target className="w-5 h-5 text-purple-600" />
            </div>
            <h3 className="font-bold text-lg mb-6">Retail Intelligence Score</h3>
            
            <div className="flex flex-col items-center justify-center mb-6">
              <div className="w-24 h-24 rounded-full border-4 border-purple-200 flex flex-col items-center justify-center relative">
                <div className="absolute inset-0 rounded-full border-4 border-purple-600 border-t-transparent rotate-45 opacity-50"></div>
                <span className="font-black text-2xl text-purple-700">9.4</span>
                <span className="text-[10px] uppercase font-bold text-muted-foreground">/ 10</span>
              </div>
              <span className="mt-3 text-sm font-bold text-purple-700 bg-purple-50 px-3 py-1 rounded-full">Overall Score</span>
            </div>
            
            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Market Position</span>
                <span className="font-semibold text-green-600">Excellent</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Price Competitiveness</span>
                <span className="font-semibold text-blue-600">Strong</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Demand</span>
                <span className="font-semibold text-orange-600">High</span>
              </div>
            </div>
          </div>

          {/* Card 4: Demand Prediction */}
          <div className="bg-card border rounded-2xl p-6 shadow-sm relative overflow-hidden opacity-90 grayscale-[0.2]">
            <div className="absolute top-4 right-4 flex items-center gap-1.5 bg-background/80 backdrop-blur-sm border px-2.5 py-1 rounded-md text-xs font-bold text-muted-foreground">
              <Lock className="w-3 h-3" /> Coming Soon
            </div>
            <div className="w-10 h-10 rounded-lg bg-orange-500/10 flex items-center justify-center mb-4">
              <LineChart className="w-5 h-5 text-orange-600" />
            </div>
            <h3 className="font-bold text-lg mb-4">Demand Prediction</h3>
            
            <div className="h-32 w-full mt-4 flex items-end justify-between px-2 pb-2 border-b border-l border-muted">
              {/* Static Chart Mockup */}
              <div className="w-8 bg-orange-200 h-[30%] rounded-t-sm relative group"><div className="absolute -top-6 left-1/2 -translate-x-1/2 text-xs font-bold opacity-0 group-hover:opacity-100 transition-opacity">30%</div></div>
              <div className="w-8 bg-orange-300 h-[50%] rounded-t-sm relative group"><div className="absolute -top-6 left-1/2 -translate-x-1/2 text-xs font-bold opacity-0 group-hover:opacity-100 transition-opacity">50%</div></div>
              <div className="w-8 bg-orange-400 h-[45%] rounded-t-sm relative group"><div className="absolute -top-6 left-1/2 -translate-x-1/2 text-xs font-bold opacity-0 group-hover:opacity-100 transition-opacity">45%</div></div>
              <div className="w-8 bg-orange-500 h-[80%] rounded-t-sm relative group"><div className="absolute -top-6 left-1/2 -translate-x-1/2 text-xs font-bold opacity-0 group-hover:opacity-100 transition-opacity">80%</div></div>
              <div className="w-8 bg-orange-600 h-[95%] rounded-t-sm relative group"><div className="absolute -top-6 left-1/2 -translate-x-1/2 text-xs font-bold opacity-0 group-hover:opacity-100 transition-opacity">95%</div></div>
            </div>
            <div className="flex justify-between mt-2 text-xs text-muted-foreground font-medium px-2">
              <span>Today</span>
              <span>Tomorrow</span>
              <span>Next Week</span>
            </div>
            
            <div className="mt-6 bg-muted/30 p-3 rounded-lg border flex justify-between items-center">
              <span className="text-sm font-semibold">Expected Demand</span>
              <span className="font-bold text-orange-600">High</span>
            </div>
          </div>

          {/* Card 5: Daily AI Summary */}
          <div className="bg-card border rounded-2xl shadow-sm relative overflow-hidden lg:col-span-2">
             <div className="p-6">
                <div className="w-10 h-10 rounded-lg bg-indigo-500/10 flex items-center justify-center mb-4">
                  <Brain className="w-5 h-5 text-indigo-600" />
                </div>
                <h3 className="font-bold text-lg mb-4">Daily AI Summary</h3>
                
                <div className="relative">
                  {/* Blur Overlay */}
                  <div className="absolute inset-0 bg-card/60 backdrop-blur-sm z-10 flex flex-col items-center justify-center border rounded-xl">
                    <Lock className="w-8 h-8 text-muted-foreground mb-3" />
                    <span className="font-bold text-lg text-foreground">Coming Soon</span>
                  </div>

                  <div className="space-y-3 text-sm bg-muted/20 p-5 rounded-xl border">
                    <div className="flex items-start gap-3">
                      <div className="mt-1 w-2 h-2 rounded-full bg-blue-500" />
                      <p><span className="font-semibold">Amazon</span> reduced prices by an average of 4% across electronics.</p>
                    </div>
                    <div className="flex items-start gap-3">
                      <div className="mt-1 w-2 h-2 rounded-full bg-gray-400" />
                      <p><span className="font-semibold">Flipkart</span> pricing remains unchanged for 48 hours.</p>
                    </div>
                    <div className="flex items-start gap-3">
                      <div className="mt-1 w-2 h-2 rounded-full bg-red-500" />
                      <p><span className="font-semibold">Myntra</span> is showing low stock indicators on top-selling SKUs.</p>
                    </div>
                    <div className="flex items-start gap-3">
                      <div className="mt-1 w-2 h-2 rounded-full bg-green-500" />
                      <p>Highest opportunity today: Premium Headphones category.</p>
                    </div>
                    <div className="mt-4 pt-4 border-t flex items-center justify-between">
                      <span className="font-semibold text-muted-foreground">Suggested action:</span>
                      <span className="font-bold bg-indigo-50 text-indigo-700 px-3 py-1 rounded border border-indigo-100">Increase price by ₹30</span>
                    </div>
                  </div>
                </div>
             </div>
          </div>

          {/* Card 6: Competitor Forecast */}
          <div className="bg-card border rounded-2xl p-6 shadow-sm relative overflow-hidden opacity-90 grayscale-[0.2]">
            <div className="absolute top-4 right-4">
              <Lock className="w-5 h-5 text-muted-foreground/50" />
            </div>
            <div className="w-10 h-10 rounded-lg bg-teal-500/10 flex items-center justify-center mb-4">
              <AlertCircle className="w-5 h-5 text-teal-600" />
            </div>
            <h3 className="font-bold text-lg mb-6">Competitor Forecast</h3>
            
            <div className="space-y-4">
               <div className="bg-muted/30 p-3 rounded-lg border">
                  <span className="text-xs text-muted-foreground block mb-1 uppercase font-bold">Expected competitor actions</span>
                  <span className="text-sm font-medium">Aggressive weekend discounting</span>
               </div>
               <div className="bg-muted/30 p-3 rounded-lg border">
                  <span className="text-xs text-muted-foreground block mb-1 uppercase font-bold">Predicted price drops</span>
                  <span className="text-sm font-medium text-red-600">Likely drop of 5-8% in 48h</span>
               </div>
               <div className="bg-muted/30 p-3 rounded-lg border">
                  <span className="text-xs text-muted-foreground block mb-1 uppercase font-bold">Expected shortages</span>
                  <span className="text-sm font-medium text-orange-600">Competitor X running out of Size M</span>
               </div>
               <div className="bg-muted/30 p-3 rounded-lg border">
                  <span className="text-xs text-muted-foreground block mb-1 uppercase font-bold">Upcoming sale events</span>
                  <span className="text-sm font-medium text-blue-600">"End of Season" starting next week</span>
               </div>
            </div>
          </div>

        </div>
      </section>

      {/* WHY AI PRICING */}
      <section className="bg-card border rounded-3xl p-10 md:p-14 shadow-sm text-center">
        <h2 className="text-3xl font-black mb-10">Why AI Dynamic Pricing?</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-4xl mx-auto text-left">
           {[
             "Detect competitor trends",
             "Predict price changes",
             "Recommend profitable pricing",
             "Reduce manual work",
             "Maximize profit margins",
             "Monitor market automatically"
           ].map((feature, i) => (
             <div key={i} className="flex items-center gap-3 p-4 rounded-xl bg-muted/40 border">
               <CheckCircle2 className="w-5 h-5 text-green-500 shrink-0" />
               <span className="font-semibold text-sm">{feature}</span>
             </div>
           ))}
        </div>
      </section>

      {/* ROADMAP & WAITLIST */}
      <section className="grid lg:grid-cols-2 gap-8">
        
        {/* Roadmap */}
        <div className="bg-card border rounded-3xl p-10 shadow-sm">
          <h2 className="text-2xl font-black mb-8">ECSpy Roadmap</h2>
          <div className="space-y-5">
            {[
              { status: 'done', text: 'Competitor Tracking' },
              { status: 'done', text: 'Price Monitoring' },
              { status: 'done', text: 'Notifications' },
              { status: 'done', text: 'Analytics' },
              { status: 'pending', text: 'AI Dynamic Pricing' },
              { status: 'pending', text: 'AI Reports' },
              { status: 'pending', text: 'Demand Prediction' },
              { status: 'pending', text: 'Market Intelligence' },
              { status: 'pending', text: 'Fully Automated Pricing' },
            ].map((item, i) => (
              <div key={i} className={`flex items-center gap-4 ${item.status === 'done' ? 'text-foreground' : 'text-muted-foreground'}`}>
                {item.status === 'done' ? (
                  <span className="w-6 h-6 rounded-full bg-green-100 text-green-600 flex items-center justify-center shrink-0">✅</span>
                ) : (
                  <span className="w-6 h-6 rounded-full bg-blue-50 text-blue-500 flex items-center justify-center shrink-0">🔄</span>
                )}
                <span className={`text-sm ${item.status === 'done' ? 'font-semibold' : 'font-medium'}`}>{item.text}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Waitlist */}
        <div className="bg-foreground text-background border rounded-3xl p-10 shadow-lg flex flex-col justify-center text-center">
          <div className="w-16 h-16 bg-primary/20 rounded-full flex items-center justify-center mx-auto mb-6">
            <Clock className="w-8 h-8 text-primary" />
          </div>
          <h2 className="text-3xl font-black mb-4">Want early access?</h2>
          <p className="text-background/70 mb-8 text-lg max-w-sm mx-auto">
            Join the waitlist and we'll notify you when ECSpy AI launches.
          </p>
          
          <div className="flex flex-col gap-3 max-w-sm mx-auto w-full">
            <input 
              type="email" 
              placeholder="name@company.com" 
              disabled
              className="w-full h-12 px-4 rounded-xl border border-background/20 bg-background/5 text-background placeholder:text-background/40 focus:outline-none cursor-not-allowed text-center"
            />
            <button 
              disabled 
              className="w-full h-12 bg-primary hover:bg-primary/90 text-primary-foreground rounded-xl font-bold transition-colors cursor-not-allowed opacity-80"
            >
              AI Waitlist is coming soon.
            </button>
          </div>
        </div>
      </section>

      {/* BOTTOM CTA */}
      <section className="text-center py-16 px-6 bg-gradient-to-br from-primary/5 to-transparent border rounded-3xl">
        <h2 className="text-3xl md:text-4xl font-black mb-4">The Future of Retail Intelligence</h2>
        <p className="text-lg text-muted-foreground max-w-2xl mx-auto mb-8">
          ECSpy AI will help businesses react faster than competitors using intelligent pricing recommendations and predictive analytics.
        </p>
        <button disabled className="bg-muted text-muted-foreground px-8 py-3 rounded-full font-bold shadow-sm flex items-center gap-2 mx-auto cursor-not-allowed">
          <Lock className="w-4 h-4" /> Coming Soon
        </button>
      </section>

    </div>
  );
}
