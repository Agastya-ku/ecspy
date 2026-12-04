'use client';

import { Activity, TrendingDown, TrendingUp, ShieldCheck } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import useSWR from 'swr';

const fetcher = (url: string) => fetch(url).then((res) => res.json());

export function CompetitorTrends() {
  const { data, isLoading } = useSWR('/api/insights/dashboard', fetcher);

  // Mocking the chart data to prevent needing heavy joins for MVP timeline
  const chartData = [
    { name: 'Last 30', drops: 4, increases: 1 },
    { name: 'Last 7', drops: 8, increases: 3 },
    { name: 'Yesterday', drops: 12, increases: 5 },
    { name: 'Today', drops: 18, increases: 2 },
  ];

  return (
    <div className="rounded-xl border bg-card text-card-foreground shadow-sm h-full flex flex-col">
      <div className="flex flex-col space-y-1.5 p-6 border-b">
        <h3 className="font-semibold leading-none tracking-tight">Competitor Trend Analysis</h3>
        <p className="text-sm text-muted-foreground mt-1">Price movement timeline and competitor behavior scoring.</p>
      </div>
      
      <div className="p-6 grid grid-cols-2 lg:grid-cols-4 gap-4 border-b">
         {isLoading ? (
            <div className="col-span-4 h-16 bg-muted animate-pulse rounded"></div>
         ) : (data?.data?.competitorScores || []).slice(0,4).map((c: any, i: number) => {
            let Icon = ShieldCheck;
            let iconColor = 'text-green-500';
            if (c.trend === 'Increasing') { Icon = TrendingUp; iconColor = 'text-amber-500'; }
            if (c.trend === 'Decreasing') { Icon = TrendingDown; iconColor = 'text-destructive'; }
            
            return (
              <div key={i} className="space-y-1">
                <p className="text-xs text-muted-foreground uppercase">{c.badge}</p>
                <div className="flex items-center gap-2">
                   <Icon className={`w-4 h-4 ${iconColor}`} />
                   <p className="font-semibold">{c.name}</p>
                </div>
                <p className="text-xs text-muted-foreground">{c.score}/100 Score</p>
              </div>
            );
         })}
      </div>

      <div className="p-6 pt-6 flex-1 min-h-[300px]">
        <h4 className="text-sm font-medium mb-4">Price Movement Timeline</h4>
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
            <Tooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
            <Area type="monotone" dataKey="drops" name="Price Drops" stroke="#ef4444" fillOpacity={1} fill="url(#colorDrops)" strokeWidth={2} />
            <Area type="monotone" dataKey="increases" name="Price Increases" stroke="#f59e0b" fillOpacity={1} fill="url(#colorInc)" strokeWidth={2} />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
