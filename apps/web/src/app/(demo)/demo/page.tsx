"use client";

import { useDemoStore } from "@/store/demo.store";
import { Package, Link as LinkIcon, TrendingDown, AlertCircle } from "lucide-react";
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts";
import { useEffect, useState } from "react";

const generateChartData = () => {
  const data = [];
  let base = 2500;
  for (let i = 30; i >= 0; i--) {
    base = base + (Math.random() * 100 - 50);
    data.push({
      date: new Date(Date.now() - i * 24 * 60 * 60 * 1000).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      price: Math.round(base)
    });
  }
  return data;
};

export default function DemoDashboardPage() {
  const { metrics, alerts } = useDemoStore();
  const [chartData, setChartData] = useState<any[]>([]);

  useEffect(() => {
    setChartData(generateChartData());
  }, []);

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground mt-2">Overview of your retail intelligence metrics.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {/* Metric Cards */}
        <div className="rounded-xl border bg-card text-card-foreground shadow-sm p-6 flex flex-col gap-2">
          <div className="flex flex-row items-center justify-between space-y-0 pb-2">
            <h3 className="tracking-tight text-sm font-medium">Total Products</h3>
            <Package className="h-4 w-4 text-muted-foreground" />
          </div>
          <div className="text-2xl font-bold">{metrics.totalProducts}</div>
          <p className="text-xs text-muted-foreground">+2 added this week</p>
        </div>

        <div className="rounded-xl border bg-card text-card-foreground shadow-sm p-6 flex flex-col gap-2">
          <div className="flex flex-row items-center justify-between space-y-0 pb-2">
            <h3 className="tracking-tight text-sm font-medium">Tracked URLs</h3>
            <LinkIcon className="h-4 w-4 text-muted-foreground" />
          </div>
          <div className="text-2xl font-bold">{metrics.trackedUrls}</div>
          <p className="text-xs text-muted-foreground">Across 5 retailers</p>
        </div>

        <div className="rounded-xl border bg-card text-card-foreground shadow-sm p-6 flex flex-col gap-2">
          <div className="flex flex-row items-center justify-between space-y-0 pb-2">
            <h3 className="tracking-tight text-sm font-medium">Price Drops</h3>
            <TrendingDown className="h-4 w-4 text-primary" />
          </div>
          <div className="text-2xl font-bold">{metrics.priceDrops}</div>
          <p className="text-xs text-muted-foreground">{metrics.priceIncreases} increases today</p>
        </div>

        <div className="rounded-xl border bg-card text-card-foreground shadow-sm p-6 flex flex-col gap-2">
          <div className="flex flex-row items-center justify-between space-y-0 pb-2">
            <h3 className="tracking-tight text-sm font-medium">Active Alerts</h3>
            <AlertCircle className="h-4 w-4 text-destructive" />
          </div>
          <div className="text-2xl font-bold text-destructive">{metrics.activeAlerts}</div>
          <p className="text-xs text-muted-foreground">Requires your attention</p>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        <div className="rounded-xl border bg-card text-card-foreground shadow-sm col-span-4 min-h-[400px] flex flex-col">
          <div className="flex flex-col space-y-1.5 p-6">
            <h3 className="font-semibold leading-none tracking-tight">Market Price Trends</h3>
            <p className="text-sm text-muted-foreground">Average price fluctuations over the last 30 days.</p>
          </div>
          <div className="p-6 pt-0 flex-1 min-h-[300px]">
             {chartData.length > 0 && (
               <ResponsiveContainer width="100%" height="100%">
                 <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                   <defs>
                     <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
                       <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3}/>
                       <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/>
                     </linearGradient>
                   </defs>
                   <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--muted))" />
                   <XAxis dataKey="date" tick={{fontSize: 12}} stroke="hsl(var(--muted-foreground))" tickMargin={10} />
                   <YAxis tick={{fontSize: 12}} stroke="hsl(var(--muted-foreground))" tickFormatter={(v) => `₹${v}`} />
                   <Tooltip 
                     contentStyle={{ backgroundColor: 'hsl(var(--card))', borderRadius: '8px', border: '1px solid hsl(var(--border))' }}
                     formatter={(value: any) => [`₹${value}`, 'Avg Price']}
                   />
                   <Area type="monotone" dataKey="price" stroke="hsl(var(--primary))" fillOpacity={1} fill="url(#colorPrice)" strokeWidth={2} />
                 </AreaChart>
               </ResponsiveContainer>
             )}
          </div>
        </div>

        <div className="rounded-xl border bg-card text-card-foreground shadow-sm col-span-3 flex flex-col">
          <div className="flex flex-col space-y-1.5 p-6">
            <h3 className="font-semibold leading-none tracking-tight">Recent Alerts</h3>
            <p className="text-sm text-muted-foreground">Latest recommendations and notifications.</p>
          </div>
          <div className="p-6 pt-0 flex-1 flex flex-col gap-4">
             {alerts.slice(0, 4).map((alert) => (
                <div key={alert.id} className="flex items-start gap-4 p-4 rounded-lg border bg-muted/20 hover:bg-muted/40 transition-colors">
                   <div className={`p-2 rounded-full ${alert.type.includes('dropped') ? 'bg-primary/10 text-primary' : 'bg-destructive/10 text-destructive'}`}>
                      {alert.type.includes('dropped') ? <TrendingDown className="h-4 w-4" /> : <AlertCircle className="h-4 w-4" />}
                   </div>
                   <div className="flex-1 min-w-0">
                      <h4 className="text-sm font-semibold truncate">{alert.product}</h4>
                      <p className="text-xs font-medium mt-1">{alert.store} • {alert.type}</p>
                      <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">{alert.message}</p>
                   </div>
                   <span className="text-[10px] text-muted-foreground whitespace-nowrap">{alert.time}</span>
                </div>
             ))}
          </div>
        </div>
      </div>
    </div>
  );
}
