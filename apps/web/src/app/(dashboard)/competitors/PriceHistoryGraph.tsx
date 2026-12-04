'use client';

import { useEffect, useState } from 'react';
import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { format } from 'date-fns';

interface HistoryPoint {
  price: number;
  checked_at: string;
}

export default function PriceHistoryGraph({ competitorId, currentPrice }: { competitorId: string, currentPrice?: number }) {
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchHistory() {
      try {
        const res = await fetch(`/api/competitors/${competitorId}/history`);
        if (res.ok) {
          const history: HistoryPoint[] = await res.json();
          
          // Map to format recharts expects
          const chartData = history.map(h => ({
            date: format(new Date(h.checked_at), 'MMM dd, HH:mm'),
            price: Number(h.price)
          }));
          
          // If we have less than 2 points, it's hard to draw an area graph.
          // We can append the current price as a secondary point if there's only 1 point.
          if (chartData.length === 1 && currentPrice !== undefined) {
             chartData.push({
               date: format(new Date(), 'MMM dd, HH:mm'),
               price: currentPrice
             });
          }

          setData(chartData);
        }
      } catch (e) {
        console.error("Failed to load history", e);
      } finally {
        setLoading(false);
      }
    }

    fetchHistory();
  }, [competitorId, currentPrice]);

  if (loading) {
    return <div className="h-16 w-32 bg-muted animate-pulse rounded-md" />;
  }

  if (data.length < 2) {
    return (
      <div className="h-16 w-32 flex items-center justify-center rounded-md border border-dashed text-xs text-muted-foreground text-center px-2">
        Not enough data
      </div>
    );
  }

  const minPrice = Math.min(...data.map(d => d.price));
  const maxPrice = Math.max(...data.map(d => d.price));
  // Add some padding to the domain
  const domainPadding = (maxPrice - minPrice) * 0.1 || maxPrice * 0.1;

  return (
    <div className="h-16 w-32">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 5, right: 0, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
              <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
            </linearGradient>
          </defs>
          <Tooltip 
            contentStyle={{ fontSize: '12px', padding: '4px 8px', borderRadius: '4px', border: '1px solid #e2e8f0' }}
            itemStyle={{ color: '#3b82f6', fontWeight: 600 }}
            labelStyle={{ display: 'none' }}
            formatter={(value: any) => [`${Number(value).toLocaleString()}`, 'Price']}
          />
          <YAxis domain={[Math.max(0, minPrice - domainPadding), maxPrice + domainPadding]} hide />
          <XAxis dataKey="date" hide />
          <Area type="monotone" dataKey="price" stroke="#3b82f6" fillOpacity={1} fill="url(#colorPrice)" strokeWidth={2} isAnimationActive={false} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
