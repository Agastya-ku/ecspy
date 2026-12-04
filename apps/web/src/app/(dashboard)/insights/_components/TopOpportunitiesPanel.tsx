'use client';

import useSWR from 'swr';
import { Target, ArrowUpRight, ArrowDownRight, AlertTriangle, Eye, Flame } from 'lucide-react';

const fetcher = (url: string) => fetch(url).then((res) => res.json());

export function TopOpportunitiesPanel() {
  const { data, isLoading } = useSWR('/api/insights/dashboard', fetcher);

  if (isLoading) {
    return (
      <div className="rounded-xl border bg-card shadow-sm h-full flex flex-col p-6 animate-pulse">
         <div className="h-6 w-1/2 bg-muted rounded mb-6"></div>
         <div className="space-y-4">
            <div className="h-16 bg-muted/50 rounded"></div>
            <div className="h-16 bg-muted/50 rounded"></div>
         </div>
      </div>
    );
  }

  const opportunities = data?.data?.opportunities || [];

  return (
    <div className="rounded-xl border bg-card text-card-foreground shadow-sm h-full flex flex-col">
      <div className="flex flex-col space-y-1.5 p-6 border-b">
        <div className="flex items-center gap-2">
          <Target className="w-5 h-5 text-primary" />
          <h3 className="font-semibold leading-none tracking-tight">Top Opportunities</h3>
        </div>
        <p className="text-sm text-muted-foreground mt-1">Highest impact actions sorted by AI urgency.</p>
      </div>
      <div className="p-0 flex-1 flex flex-col">
         {opportunities.length === 0 ? (
           <div className="p-6 text-center text-sm text-muted-foreground">No urgent opportunities detected.</div>
         ) : (
           opportunities.map((opp: any, idx: number) => {
             let Icon = AlertTriangle;
             let iconColor = 'text-amber-500 bg-amber-500/10';
             
             if (opp.actionType?.includes('Increase')) {
               Icon = ArrowUpRight;
               iconColor = 'text-green-500 bg-green-500/10';
             } else if (opp.actionType?.includes('Decrease') || opp.actionType?.includes('Reduce')) {
               Icon = ArrowDownRight;
               iconColor = 'text-blue-500 bg-blue-500/10';
             } else if (opp.actionType?.includes('Watch') || opp.actionType?.includes('Monitor')) {
               Icon = Eye;
               iconColor = 'text-purple-500 bg-purple-500/10';
             }

             return (
               <div key={idx} className="p-4 border-b last:border-b-0 flex items-start gap-4 hover:bg-muted/50 transition-colors">
                  <div className={`p-2 rounded-full mt-1 ${iconColor}`}>
                     <Icon className="w-4 h-4" />
                  </div>
                  <div className="flex-1">
                     <div className="flex items-center gap-2 mb-1">
                       {opp.priority === 'Urgent' && <Flame className="w-3.5 h-3.5 text-destructive" />}
                       <p className="font-medium text-sm">{opp.recommendation}</p>
                     </div>
                     <p className="text-xs text-muted-foreground leading-relaxed">{opp.explanation}</p>
                     <div className="mt-2 flex items-center gap-4 text-[10px] font-semibold">
                        <span className="text-green-500">Impact: ₹{opp.impact?.toLocaleString() || 0}</span>
                        <span className="text-blue-500 border-l pl-4 border-muted">Confidence: {opp.confidence}%</span>
                     </div>
                  </div>
               </div>
             );
           })
         )}
      </div>
    </div>
  );
}
