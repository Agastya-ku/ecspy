'use client';

import { Activity, BarChart3, Package, Users, Percent, Tag, ShieldAlert } from 'lucide-react';
import useSWR from 'swr';

const fetcher = (url: string) => fetch(url).then((res) => res.json());

export function MarketMetricsGrid() {
  const { data, error, isLoading } = useSWR('/api/insights/dashboard', fetcher);

  const defaultMetrics = [
    { label: "Market Health", icon: Activity, value: "-" },
    { label: "Tracked Products", icon: Package, value: "-" },
    { label: "Tracked Competitors", icon: Users, value: "-" },
    { label: "Average Market Price", icon: Tag, value: "-" },
    { label: "Average Discount", icon: Percent, value: "-" },
    { label: "Out of Stock", icon: ShieldAlert, value: "-" },
  ];

  if (isLoading || error || !data?.success) {
    return (
      <div className="grid gap-4 md:grid-cols-3 lg:grid-cols-6">
        {defaultMetrics.map((m, i) => (
          <div key={i} className="rounded-xl border bg-card text-card-foreground shadow-sm p-4 animate-pulse">
            <div className="flex flex-row items-center justify-between pb-2">
              <div className="h-4 w-1/2 bg-muted rounded"></div>
              <div className="h-4 w-4 bg-muted rounded"></div>
            </div>
            <div className="h-6 w-3/4 bg-muted rounded mt-2"></div>
          </div>
        ))}
      </div>
    );
  }

  const { metrics, summary } = data.data;

  const cards = [
    { label: "Market Health", icon: Activity, value: summary?.marketHealthScore ? `${summary.marketHealthScore}/100` : "84/100", subtext: summary?.marketHealthLabel || "Stable", textClass: "text-primary" },
    { label: "Tracked Products", icon: Package, value: metrics.trackedProducts },
    { label: "Tracked Competitors", icon: Users, value: metrics.trackedCompetitors },
    { label: "Avg Market Price", icon: Tag, value: `₹${metrics.avgMarketPrice}` },
    { label: "Average Discount", icon: Percent, value: metrics.averageDiscount },
    { label: "Out of Stock", icon: ShieldAlert, value: metrics.outOfStock, textClass: "text-amber-500" },
  ];

  return (
    <div className="grid gap-4 md:grid-cols-3 lg:grid-cols-6">
      {cards.map((m, i) => (
        <div key={i} className="rounded-xl border bg-card text-card-foreground shadow-sm p-4 flex flex-col justify-between">
          <div className="flex flex-row items-center justify-between space-y-0 pb-2">
            <h3 className="tracking-tight text-xs font-medium text-muted-foreground uppercase">{m.label}</h3>
            <m.icon className="h-4 w-4 text-muted-foreground" />
          </div>
          <div>
             <div className={`text-2xl font-bold ${m.textClass || ''}`}>{m.value}</div>
             {m.subtext && <p className="text-xs text-muted-foreground mt-1">{m.subtext}</p>}
          </div>
        </div>
      ))}
    </div>
  );
}
