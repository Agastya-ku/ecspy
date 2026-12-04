"use client";

import { 
  Lock, 
  Sparkles, 
  LineChart as LineChartIcon, 
  TrendingUp, 
  TrendingDown,
  Target, 
  Zap, 
  Clock, 
  CheckCircle2, 
  Brain, 
  AlertCircle,
  Activity,
  ShieldCheck,
  ChevronRight
} from "lucide-react";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

import { ReportsExport } from './_components/ReportsExport';

const chartData = [
  { name: 'Last 30', drops: 4, increases: 1 },
  { name: 'Last 7', drops: 8, increases: 3 },
  { name: 'Yesterday', drops: 12, increases: 5 },
  { name: 'Today', drops: 18, increases: 2 },
];

export default function InsightsDashboardPage() {
  return (
    <div className="space-y-12 pb-24 max-w-[1400px] animate-in fade-in duration-500">
      
      {/* HEADER */}
      <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-3 mb-3">
            <h1 className="text-3xl font-bold tracking-tight">AI Retail Intelligence</h1>
            <span className="bg-primary/10 text-primary px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider border border-primary/20 flex items-center gap-1.5 print:hidden">
              🚀 Coming Soon
            </span>
          </div>
          <p className="text-muted-foreground text-lg max-w-2xl">
            Advanced retail intelligence powered by AI. Analyze competitor behavior, pricing trends, market movements, and demand forecasting.
          </p>
        </div>
        
        <div className="flex items-center gap-3 print:hidden">
           <ReportsExport />
        </div>
      </div>

      {/* PRINT-ONLY REPORT SUMMARY */}
      <div className="hidden print:block mb-8 border-b pb-6">
        <h2 className="text-2xl font-bold mb-2 border-b pb-2">AI Retail Intelligence Preview Report</h2>
        <div className="mb-4">
          <span className="font-semibold text-muted-foreground">Status: </span>
          <span className="font-bold text-primary">Coming Soon</span>
        </div>
        <h3 className="font-bold mb-3 text-lg">Upcoming Features</h3>
        <ul className="list-disc pl-6 space-y-2">
          <li>AI Market Summary</li>
          <li>Demand Forecasting</li>
          <li>Competitor Intelligence</li>
          <li>Price Prediction</li>
          <li>Smart Pricing Recommendations</li>
        </ul>
      </div>

      {/* HERO SECTION */}
      <section className="bg-foreground text-background border rounded-3xl p-10 lg:p-14 shadow-lg text-center relative overflow-hidden">
        {/* Abstract shapes */}
        <div className="absolute top-0 right-0 -mt-20 -mr-20 w-64 h-64 bg-primary/20 rounded-full blur-3xl"></div>
        <div className="absolute bottom-0 left-0 -mb-20 -ml-20 w-64 h-64 bg-blue-500/20 rounded-full blur-3xl"></div>
        
        <div className="relative z-10 max-w-3xl mx-auto space-y-8">
          <div className="w-16 h-16 bg-primary/20 rounded-2xl flex items-center justify-center mx-auto mb-2">
            <Brain className="w-8 h-8 text-primary" />
          </div>
          <h2 className="text-4xl md:text-5xl font-black tracking-tight">Retail Intelligence is coming soon.</h2>
          <p className="text-xl text-background/80 leading-relaxed">
            ECSpy AI will automatically analyze thousands of competitor price changes, stock movements and historical trends to generate actionable business insights.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-4">
            {['Competitor Analysis', 'Market Trends', 'Demand Forecasting', 'AI Recommendations'].map((badge, i) => (
              <span key={i} className="flex items-center gap-2 bg-background/10 backdrop-blur-sm border border-background/20 px-4 py-2 rounded-full text-sm font-semibold">
                <CheckCircle2 className="w-4 h-4 text-green-400" /> {badge}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURE PREVIEW GRID */}
      <section className="space-y-6">
        <h2 className="text-2xl font-bold tracking-tight">AI Capability Previews</h2>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          
          {/* Card 1: AI Market Summary */}
          <div className="bg-card border rounded-2xl shadow-sm relative overflow-hidden opacity-90 grayscale-[0.2]">
            <div className="absolute top-4 right-4 flex items-center gap-1.5 bg-background/80 backdrop-blur-sm border px-2.5 py-1 rounded-md text-xs font-bold text-muted-foreground z-20">
              <Lock className="w-3 h-3" /> Coming Soon
            </div>
            <div className="p-6 relative z-10 h-full">
              <h3 className="font-bold text-lg mb-4 flex items-center gap-2"><Activity className="w-5 h-5 text-blue-500" /> AI Market Summary</h3>
              <div className="blur-[3px] space-y-4 select-none">
                <ul className="space-y-3 font-medium text-sm">
                  <li className="flex items-center gap-2"><span>•</span> 42 products analyzed</li>
                  <li className="flex items-center gap-2"><span>•</span> 15 competitors reduced prices</li>
                  <li className="flex items-center gap-2"><span>•</span> 7 products trending</li>
                  <li className="flex items-center gap-2 text-green-600 font-bold"><span>•</span> Highest opportunity detected</li>
                </ul>
              </div>
            </div>
          </div>

          {/* Card 2: Competitor Intelligence */}
          <div className="bg-card border rounded-2xl p-6 shadow-sm relative overflow-hidden opacity-90 grayscale-[0.2]">
            <div className="absolute top-4 right-4"><Lock className="w-4 h-4 text-muted-foreground/50" /></div>
            <h3 className="font-bold text-lg mb-6 flex items-center gap-2"><Target className="w-5 h-5 text-red-500" /> Competitor Intelligence</h3>
            <div className="space-y-4">
              <div className="flex justify-between items-center border-b pb-3">
                <span className="font-semibold">Amazon</span>
                <span className="text-sm text-red-600 font-medium">Aggressive pricing</span>
              </div>
              <div className="flex justify-between items-center border-b pb-3">
                <span className="font-semibold">Flipkart</span>
                <span className="text-sm text-muted-foreground font-medium">Stable pricing</span>
              </div>
              <div className="flex justify-between items-center border-b pb-3">
                <span className="font-semibold">Myntra</span>
                <span className="text-sm text-orange-600 font-medium">Stock running low</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="font-semibold">Ajio</span>
                <span className="text-sm text-blue-600 font-medium">Preparing sale</span>
              </div>
            </div>
          </div>

          {/* Card 3: AI Opportunity Scanner */}
          <div className="bg-card border rounded-2xl p-6 shadow-sm relative overflow-hidden opacity-90 grayscale-[0.2]">
            <div className="absolute top-4 right-4 flex items-center gap-1.5 bg-background/80 backdrop-blur-sm border px-2.5 py-1 rounded-md text-xs font-bold text-muted-foreground">
              <Lock className="w-3 h-3" /> Coming Soon
            </div>
            <h3 className="font-bold text-lg mb-6 flex items-center gap-2"><Sparkles className="w-5 h-5 text-yellow-500" /> AI Opportunity Scanner</h3>
            <div className="bg-green-50 border border-green-100 rounded-xl p-4 mb-4">
              <span className="text-xs font-bold text-green-700 uppercase tracking-wider mb-1 block">High Opportunity</span>
              <span className="font-bold text-lg">Premium Shirts</span>
            </div>
            <div className="space-y-3">
              <div className="flex justify-between items-center bg-muted/40 p-3 rounded-lg">
                <span className="text-sm text-muted-foreground">Estimated Margin</span>
                <span className="font-bold text-green-600">+12%</span>
              </div>
              <div className="flex justify-between items-center bg-muted/40 p-3 rounded-lg">
                <span className="text-sm text-muted-foreground">Confidence</span>
                <span className="font-bold">94%</span>
              </div>
            </div>
          </div>

          {/* Card 4: Demand Forecast */}
          <div className="bg-card border rounded-2xl p-6 shadow-sm relative overflow-hidden opacity-90 grayscale-[0.2]">
            <div className="absolute top-4 right-4"><Lock className="w-4 h-4 text-muted-foreground/50" /></div>
            <h3 className="font-bold text-lg mb-4 flex items-center gap-2"><LineChartIcon className="w-5 h-5 text-orange-500" /> Demand Forecast</h3>
            
            <div className="h-28 w-full mt-2 flex items-end justify-between px-2 pb-2 border-b border-l border-muted relative">
              <div className="w-10 bg-orange-200 h-[40%] rounded-t-sm"></div>
              <div className="w-10 bg-orange-300 h-[65%] rounded-t-sm"></div>
              <div className="w-10 bg-orange-500 h-[90%] rounded-t-sm"></div>
            </div>
            <div className="flex justify-between mt-2 text-[10px] uppercase text-muted-foreground font-bold px-2 mb-4">
              <span>Today</span>
              <span>Tomorrow</span>
              <span>Next Week</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm font-semibold">Demand Trend</span>
              <span className="text-sm font-bold text-orange-600 bg-orange-50 px-2 py-1 rounded">High</span>
            </div>
          </div>

          {/* Card 5: Price Prediction */}
          <div className="bg-card border rounded-2xl p-6 shadow-sm relative overflow-hidden opacity-90 grayscale-[0.2]">
            <div className="absolute top-4 right-4 flex items-center gap-1.5 bg-background/80 backdrop-blur-sm border px-2.5 py-1 rounded-md text-xs font-bold text-muted-foreground">
              <Lock className="w-3 h-3" /> Coming Soon
            </div>
            <h3 className="font-bold text-lg mb-6 flex items-center gap-2"><TrendingDown className="w-5 h-5 text-indigo-500" /> Price Prediction</h3>
            
            <div className="space-y-4">
              <div className="flex justify-between items-center pb-4 border-b">
                <span className="text-sm text-muted-foreground">Current Price</span>
                <span className="font-bold text-lg">₹1,249</span>
              </div>
              <div className="flex justify-between items-center pb-4 border-b">
                <span className="text-sm font-semibold text-indigo-600">Predicted Price</span>
                <span className="font-black text-2xl text-indigo-600">₹1,199</span>
              </div>
              <div className="flex justify-between items-center bg-red-50 text-red-700 p-3 rounded-lg border border-red-100">
                <span className="text-sm font-bold">Expected Change</span>
                <span className="font-black">−4%</span>
              </div>
            </div>
          </div>

          {/* Card 6: Retail Intelligence Score */}
          <div className="bg-card border rounded-2xl p-6 shadow-sm relative overflow-hidden opacity-90 grayscale-[0.2]">
            <div className="absolute top-4 right-4"><Lock className="w-4 h-4 text-muted-foreground/50" /></div>
            <h3 className="font-bold text-lg mb-6 flex items-center gap-2"><ShieldCheck className="w-5 h-5 text-teal-500" /> Retail Intelligence Score</h3>
            
            <div className="flex items-center gap-6 mb-6">
              <div className="w-20 h-20 rounded-full border-4 border-teal-200 flex flex-col items-center justify-center relative shrink-0">
                <div className="absolute inset-0 rounded-full border-4 border-teal-500 border-t-transparent rotate-45 opacity-50"></div>
                <span className="font-black text-xl text-teal-700">9.5</span>
              </div>
              <div className="space-y-1 w-full">
                <div className="flex justify-between text-xs">
                  <span className="text-muted-foreground">Competition</span>
                  <span className="font-semibold text-orange-500">Medium</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-muted-foreground">Market Position</span>
                  <span className="font-semibold text-green-500">Excellent</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-muted-foreground">Demand</span>
                  <span className="font-semibold text-teal-600">High</span>
                </div>
              </div>
            </div>
            
            <button disabled className="w-full bg-muted text-muted-foreground py-2.5 rounded-lg text-sm font-bold flex items-center justify-center gap-2 cursor-not-allowed">
              <Lock className="w-4 h-4" /> Locked
            </button>
          </div>

        </div>
      </section>

      {/* DASHBOARD PREVIEW ROW */}
      <div className="grid md:grid-cols-2 lg:grid-cols-7 gap-6">
         {/* Competitor Trend Analysis */}
         <div className="lg:col-span-4 rounded-2xl border bg-card text-card-foreground shadow-sm flex flex-col relative overflow-hidden opacity-95">
            <div className="absolute inset-0 bg-background/20 backdrop-blur-[1px] z-20 flex items-center justify-center pointer-events-none">
              <span className="bg-background/90 text-foreground border shadow-lg px-6 py-2.5 rounded-full font-bold flex items-center gap-2">
                <Lock className="w-4 h-4" /> Preview Data • Coming Soon
              </span>
            </div>
            
            <div className="flex flex-col space-y-1.5 p-6 border-b relative z-10">
              <h3 className="font-semibold leading-none tracking-tight text-lg">Competitor Trend Analysis</h3>
              <p className="text-sm text-muted-foreground mt-1">Price movement timeline and competitor behavior scoring.</p>
            </div>
            
            <div className="p-6 grid grid-cols-2 lg:grid-cols-4 gap-4 border-b relative z-10">
               <div className="space-y-1">
                 <p className="text-xs text-muted-foreground uppercase">Aggressive</p>
                 <div className="flex items-center gap-2">
                    <TrendingDown className="w-4 h-4 text-destructive" />
                    <p className="font-semibold">Amazon</p>
                 </div>
                 <p className="text-xs text-muted-foreground">85/100 Score</p>
               </div>
               <div className="space-y-1">
                 <p className="text-xs text-muted-foreground uppercase">Stable</p>
                 <div className="flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-green-500" />
                    <p className="font-semibold">Flipkart</p>
                 </div>
                 <p className="text-xs text-muted-foreground">92/100 Score</p>
               </div>
               <div className="space-y-1">
                 <p className="text-xs text-muted-foreground uppercase">Increasing</p>
                 <div className="flex items-center gap-2">
                    <TrendingUp className="w-4 h-4 text-amber-500" />
                    <p className="font-semibold">Myntra</p>
                 </div>
                 <p className="text-xs text-muted-foreground">78/100 Score</p>
               </div>
               <div className="space-y-1">
                 <p className="text-xs text-muted-foreground uppercase">Stable</p>
                 <div className="flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-green-500" />
                    <p className="font-semibold">Ajio</p>
                 </div>
                 <p className="text-xs text-muted-foreground">88/100 Score</p>
               </div>
            </div>

            <div className="p-6 pt-6 flex-1 min-h-[300px] relative z-10">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorDrops" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#ef4444" stopOpacity={0}/>
                    </linearGradient>
                    <linearGradient id="colorInc" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#f59e0b" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} opacity={0.3} />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fontSize: 12}} dy={10} />
                  <YAxis axisLine={false} tickLine={false} tick={{fontSize: 12}} />
                  <Area type="monotone" dataKey="drops" name="Price Drops" stroke="#ef4444" fillOpacity={1} fill="url(#colorDrops)" strokeWidth={2} />
                  <Area type="monotone" dataKey="increases" name="Price Increases" stroke="#f59e0b" fillOpacity={1} fill="url(#colorInc)" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
         </div>

         {/* Top Opportunities */}
         <div className="lg:col-span-3 rounded-2xl border bg-card shadow-sm p-6 relative overflow-hidden opacity-95">
            <div className="absolute inset-0 bg-background/20 backdrop-blur-[1px] z-20 flex items-center justify-center pointer-events-none">
              <span className="bg-background/90 text-foreground border shadow-lg px-6 py-2.5 rounded-full font-bold flex items-center gap-2">
                <Lock className="w-4 h-4" /> Coming Soon
              </span>
            </div>
            
            <h3 className="font-semibold text-lg mb-6">Top Opportunities</h3>
            
            <div className="space-y-4 relative z-10">
              <div className="p-4 border rounded-xl bg-muted/20">
                <h4 className="font-bold mb-3">Premium Shirt</h4>
                <div className="flex justify-between items-center text-sm">
                  <span className="text-muted-foreground">Potential Margin</span>
                  <span className="font-bold text-green-600">+₹120</span>
                </div>
                <div className="flex justify-between items-center text-sm mt-2">
                  <span className="text-muted-foreground">Confidence</span>
                  <span className="font-semibold">92%</span>
                </div>
              </div>

              <div className="p-4 border rounded-xl bg-muted/20">
                <h4 className="font-bold mb-3">Casual Shirt</h4>
                <div className="flex justify-between items-center text-sm">
                  <span className="text-muted-foreground">Demand</span>
                  <span className="font-bold text-orange-500">High</span>
                </div>
                <div className="flex justify-between items-center text-sm mt-2">
                  <span className="text-muted-foreground">Competition</span>
                  <span className="font-semibold text-blue-500">Low</span>
                </div>
              </div>

              <div className="p-4 border rounded-xl bg-muted/20">
                <h4 className="font-bold mb-3">Jeans</h4>
                <div className="flex justify-between items-center text-sm">
                  <span className="text-muted-foreground">Expected Growth</span>
                  <span className="font-bold text-green-600">18%</span>
                </div>
              </div>
            </div>
         </div>
      </div>

      {/* AI MARKET INSIGHTS LIST */}
      <section className="bg-card border rounded-3xl p-10 shadow-sm text-center">
        <h2 className="text-3xl font-black mb-10">What ECSpy AI will provide</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-5xl mx-auto text-left">
           {[
             "Predict competitor price changes",
             "Recommend profitable prices",
             "Detect market trends",
             "Identify stock shortages",
             "Estimate demand",
             "Monitor sales events"
           ].map((feature, i) => (
             <div key={i} className="flex items-center gap-3 p-5 rounded-xl bg-muted/40 border">
               <Zap className="w-5 h-5 text-primary shrink-0" />
               <span className="font-semibold">{feature}</span>
             </div>
           ))}
        </div>
      </section>

      {/* ROADMAP & WAITLIST */}
      <section className="grid md:grid-cols-2 gap-8">
        
        {/* Roadmap */}
        <div className="bg-card border rounded-3xl p-10 shadow-sm">
          <h2 className="text-2xl font-black mb-8">Roadmap</h2>
          <div className="space-y-6">
            <div className="space-y-4">
              <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Completed</h4>
              {[
                'Competitor Tracking',
                'Price Monitoring',
                'Notifications',
                'Reports'
              ].map((item, i) => (
                <div key={`done-${i}`} className="flex items-center gap-3 text-foreground">
                  <CheckCircle2 className="w-5 h-5 text-green-500" />
                  <span className="font-semibold">{item}</span>
                </div>
              ))}
            </div>
            
            <div className="pt-4 border-t space-y-4">
              <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Upcoming</h4>
              {[
                'AI Retail Intelligence',
                'Demand Prediction',
                'Price Prediction',
                'Smart Pricing',
                'Market Share Analysis'
              ].map((item, i) => (
                <div key={`pend-${i}`} className="flex items-center gap-3 text-muted-foreground">
                  <span className="w-5 h-5 rounded-full bg-blue-50 flex items-center justify-center shrink-0 border border-blue-100">
                    <span className="text-[10px]">🔄</span>
                  </span>
                  <span className="font-medium">{item}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Waitlist */}
        <div className="bg-foreground text-background border rounded-3xl p-10 shadow-lg flex flex-col justify-center text-center">
          <div className="w-16 h-16 bg-primary/20 rounded-full flex items-center justify-center mx-auto mb-6">
            <Clock className="w-8 h-8 text-primary" />
          </div>
          <h2 className="text-3xl font-black mb-4">Want early access?</h2>
          <p className="text-background/70 mb-8 text-lg max-w-sm mx-auto">
            Be the first to try ECSpy AI Retail Intelligence when it launches.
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
              Coming Soon
            </button>
          </div>
        </div>
      </section>

      {/* BOTTOM CTA */}
      <section className="text-center py-16 px-6 bg-gradient-to-br from-primary/5 to-transparent border rounded-3xl">
        <h2 className="text-3xl md:text-4xl font-black mb-4">Retail Intelligence for Modern Brands</h2>
        <p className="text-lg text-muted-foreground max-w-2xl mx-auto mb-8">
          Turn competitor data into business decisions with AI-powered market intelligence.
        </p>
        <button disabled className="bg-muted text-muted-foreground px-10 py-3.5 rounded-full font-bold shadow-sm flex items-center gap-2 mx-auto cursor-not-allowed text-sm">
          <Lock className="w-4 h-4" /> Coming Soon
        </button>
      </section>

    </div>
  );
}
