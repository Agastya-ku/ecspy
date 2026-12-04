'use client';

import { Brain } from 'lucide-react';
import useSWR from 'swr';

const fetcher = (url: string) => fetch(url).then((res) => res.json());

export function MarketSummaryHero() {
  const { data, error, isLoading } = useSWR('/api/insights/dashboard', fetcher);

  if (isLoading) {
    return (
      <div className="rounded-xl border bg-card text-card-foreground shadow-sm p-8 animate-pulse">
        <div className="h-6 w-48 bg-muted rounded mb-6"></div>
        <div className="grid md:grid-cols-2 gap-8">
          <div className="space-y-4">
             <div className="h-4 w-full bg-muted rounded"></div>
             <div className="h-4 w-3/4 bg-muted rounded"></div>
             <div className="h-4 w-5/6 bg-muted rounded"></div>
          </div>
          <div className="space-y-4">
             <div className="h-4 w-full bg-muted rounded"></div>
             <div className="h-4 w-3/4 bg-muted rounded"></div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !data?.success) {
    return (
      <div className="rounded-xl border border-destructive/20 bg-destructive/5 p-6 text-destructive">
        <p>Failed to load AI Market Summary.</p>
      </div>
    );
  }

  const { metrics, summary } = data.data;

  return (
    <div className="rounded-xl border bg-card text-card-foreground shadow-sm overflow-hidden relative">
      <div className="absolute top-0 right-0 p-8 opacity-5">
         <Brain className="w-64 h-64" />
      </div>
      <div className="p-8 relative z-10">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-2.5 rounded-lg bg-primary/10 text-primary">
            <Brain className="w-6 h-6" />
          </div>
          <h2 className="text-2xl font-bold tracking-tight">AI Market Summary</h2>
        </div>

        <div className="grid md:grid-cols-2 gap-12">
          {/* Today's Stats */}
          <div>
             <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-4">Today</h3>
             <ul className="space-y-3">
               <li className="flex items-center gap-3">
                 <span className="w-2 h-2 rounded-full bg-blue-500"></span>
                 <span className="text-sm font-medium">{metrics.trackedCompetitors} competitors monitored</span>
               </li>
               <li className="flex items-center gap-3">
                 <span className="w-2 h-2 rounded-full bg-green-500"></span>
                 <span className="text-sm font-medium">{summary.productsCheaper || 0} products became cheaper</span>
               </li>
               <li className="flex items-center gap-3">
                 <span className="w-2 h-2 rounded-full bg-amber-500"></span>
                 <span className="text-sm font-medium">{metrics.outOfStock} products are now out of stock</span>
               </li>
               <li className="flex items-center gap-3">
                 <span className="w-2 h-2 rounded-full bg-indigo-500"></span>
                 <span className="text-sm font-medium">Your average price is {metrics.priceDiffPercent || 0}% vs market</span>
               </li>
               <li className="flex items-center gap-3 mt-4 pt-4 border-t">
                 <span className="text-sm text-muted-foreground">Estimated revenue opportunity:</span>
                 <span className="text-lg font-bold text-green-600 dark:text-green-400">₹{summary.estimatedRevenueOpportunity?.toLocaleString() || 0}</span>
               </li>
             </ul>
          </div>

          {/* AI Recommendation */}
          <div className="bg-muted/30 rounded-xl p-6 border border-primary/10">
             <h3 className="text-sm font-semibold text-primary uppercase tracking-wider mb-3">AI Recommendation</h3>
             <p className="text-sm leading-relaxed mb-4">{summary.summaryText}</p>
             <div className="space-y-2">
                {summary.recommendations?.map((rec: string, i: number) => (
                  <div key={i} className="flex items-start gap-2 bg-background p-3 rounded-md border text-sm shadow-sm">
                    <span className="font-bold text-primary mr-1">&bull;</span>
                    {rec}
                  </div>
                ))}
             </div>
          </div>
        </div>
      </div>
    </div>
  );
}
