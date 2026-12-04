'use client';

import useSWR from 'swr';
import { ArrowDown, ArrowUp, Plus, Minus, AlertCircle, ShoppingCart } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

const fetcher = (url: string) => fetch(url).then((res) => res.json());

export function PriceTimeline() {
  const { data, isLoading } = useSWR('/api/insights/dashboard', fetcher);

  if (isLoading) {
    return <div className="animate-pulse space-y-4 p-4"><div className="h-4 w-1/2 bg-muted rounded"></div></div>;
  }

  const events = data?.data?.timelineEvents || [];

  if (events.length === 0) {
    return <div className="p-6 text-center text-muted-foreground text-sm">No recent market events detected.</div>;
  }

  return (
    <div className="relative space-y-0 pl-6 border-l-2 border-muted ml-4 mt-4 pb-4">
      {events.map((event: any, i: number) => {
        
        let Icon = Minus;
        let iconBg = 'bg-muted text-muted-foreground';
        
        if (event.type === 'DROP') { Icon = ArrowDown; iconBg = 'bg-blue-500 text-white'; }
        else if (event.type === 'INCREASE') { Icon = ArrowUp; iconBg = 'bg-amber-500 text-white'; }
        else if (event.type === 'OUT_OF_STOCK') { Icon = AlertCircle; iconBg = 'bg-destructive text-white'; }
        else if (event.type === 'NEW_COMPETITOR') { Icon = Plus; iconBg = 'bg-green-500 text-white'; }

        return (
          <div key={event.id || i} className="relative mb-8 last:mb-0">
            <div className={`absolute -left-[35px] top-1 p-1.5 rounded-full ${iconBg} shadow-sm border-2 border-background`}>
               <Icon className="w-3.5 h-3.5" />
            </div>
            <div className="bg-muted/20 border rounded-lg p-4">
               <div className="flex justify-between items-start mb-2">
                 <div>
                    <h4 className="text-sm font-semibold">{event.marketplace} <span className="text-muted-foreground font-normal mx-1">&bull;</span> {event.product}</h4>
                    <p className="text-xs text-muted-foreground mt-0.5">
                       {event.oldPrice && event.newPrice ? (
                         <span>Changed from ₹{event.oldPrice} to <span className="font-bold text-foreground">₹{event.newPrice}</span></span>
                       ) : event.type === 'OUT_OF_STOCK' ? 'Product became Out of Stock' : 'Market movement detected'}
                    </p>
                 </div>
                 <span className="text-[10px] text-muted-foreground whitespace-nowrap">
                   {formatDistanceToNow(new Date(event.timestamp), { addSuffix: true })}
                 </span>
               </div>
               <div className="mt-3 p-2.5 bg-background rounded border text-xs text-muted-foreground flex gap-2 items-start">
                 <span className="text-primary font-bold">AI:</span> 
                 {event.explanation}
               </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
