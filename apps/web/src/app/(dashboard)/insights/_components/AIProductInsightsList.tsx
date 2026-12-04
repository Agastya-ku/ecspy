'use client';

import useSWR from 'swr';
import { Package, Target, Clock, ArrowRight, Activity, Percent } from 'lucide-react';
import { useState } from 'react';

const fetcher = (url: string) => fetch(url).then((res) => res.json());

function ProductInsightRow({ product }: { product: any }) {
  const { data, isLoading } = useSWR(`/api/insights/products?productId=${product.id}`, fetcher);
  
  if (isLoading || !data) {
    return (
      <div className="p-6 border rounded-xl bg-card animate-pulse">
        <div className="h-4 w-1/4 bg-muted rounded mb-4"></div>
        <div className="h-20 bg-muted/50 rounded"></div>
      </div>
    );
  }

  const ai = data.data;

  // Map AI action to styling
  const actionColor = 
    ai.action === 'Increase Price' ? 'text-green-500 bg-green-500/10 border-green-500/20' :
    ai.action === 'Decrease Price' ? 'text-blue-500 bg-blue-500/10 border-blue-500/20' :
    ai.action === 'Out of Stock Opportunity' ? 'text-purple-500 bg-purple-500/10 border-purple-500/20' :
    'text-amber-500 bg-amber-500/10 border-amber-500/20';

  return (
    <div className="p-6 border rounded-xl bg-card shadow-sm flex flex-col md:flex-row gap-6">
      <div className="md:w-1/4 flex flex-col gap-2 border-r pr-6">
         {product.image_url ? (
            <img src={product.image_url} alt={product.name} className="w-16 h-16 rounded-md object-cover border" />
         ) : (
            <div className="w-16 h-16 rounded-md bg-muted flex items-center justify-center">
              <Package className="w-6 h-6 text-muted-foreground" />
            </div>
         )}
         <h4 className="font-semibold text-sm line-clamp-2 leading-tight">{product.name}</h4>
         <p className="text-muted-foreground text-xs">Base Price: ₹{product.base_price}</p>
      </div>

      <div className="flex-1 grid md:grid-cols-2 gap-6">
         {/* Insights & Recommendation (Section 2 & 9 & 10) */}
         <div className="space-y-4">
            <div>
               <div className="flex items-center gap-2 mb-1">
                 <Activity className="w-4 h-4 text-primary" />
                 <span className="text-xs font-semibold uppercase text-muted-foreground tracking-wider">AI Insight</span>
               </div>
               <p className="text-sm font-medium">{ai.insight}</p>
            </div>
            <div className="p-3 rounded-lg bg-muted/30 border">
               <div className="flex items-center justify-between mb-2">
                 <span className="text-xs font-semibold text-muted-foreground uppercase">Recommended Action</span>
                 <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${actionColor}`}>
                   {ai.action}
                 </span>
               </div>
               <p className="text-sm">{ai.recommendation}</p>
               <div className="mt-3 flex items-center justify-between pt-3 border-t border-dashed">
                 <span className="text-xs text-muted-foreground">Target Price</span>
                 <span className="font-bold text-sm">₹{ai.recommendedPrice}</span>
               </div>
            </div>
         </div>

         {/* Predictions (Section 5 & 6) */}
         <div className="space-y-4">
            <div className="flex gap-4">
               <div className="flex-1 bg-muted/30 border rounded-lg p-3">
                  <div className="flex items-center gap-2 mb-2">
                    <Target className="w-4 h-4 text-muted-foreground" />
                    <span className="text-xs font-semibold text-muted-foreground uppercase">Prediction</span>
                  </div>
                  <p className="text-xs font-medium">Expected ₹{ai.predictedPrice || ai.recommendedPrice} in {ai.predictionDate || '5 Days'}</p>
                  <p className="text-[10px] text-muted-foreground mt-1 line-clamp-2">{ai.reason}</p>
                  <div className="mt-2 pt-2 border-t border-dashed flex justify-between items-center">
                    <span className="text-[10px] text-muted-foreground">Confidence</span>
                    <span className="text-xs font-bold text-green-500">{ai.confidence}%</span>
                  </div>
               </div>
            </div>

            <div className="flex gap-4">
               <div className="flex-1 bg-muted/30 border rounded-lg p-3">
                  <div className="flex items-center gap-2 mb-2">
                    <Clock className="w-4 h-4 text-muted-foreground" />
                    <span className="text-xs font-semibold text-muted-foreground uppercase">Best Time To Buy</span>
                  </div>
                  <p className="text-xs font-medium">{ai.bestTimeToBuy}</p>
                  <div className="mt-2 pt-2 border-t border-dashed flex justify-between items-center">
                    <span className="text-[10px] text-muted-foreground">Expected Discount</span>
                    <span className="text-xs font-bold text-blue-500">{ai.expectedDiscount}</span>
                  </div>
               </div>
               
               {/* Risk Score (Section 5) */}
               <div className="flex-1 bg-muted/30 border rounded-lg p-3">
                  <div className="flex items-center gap-2 mb-2">
                    <Activity className="w-4 h-4 text-muted-foreground" />
                    <span className="text-xs font-semibold text-muted-foreground uppercase">Risk</span>
                  </div>
                  <div className="flex items-end gap-1">
                     <p className={`text-xl font-bold leading-none ${ai.productRiskLabel === 'High' || ai.productRiskLabel === 'Critical' ? 'text-destructive' : 'text-primary'}`}>{ai.productRiskScore || 45}</p>
                     <p className="text-[10px] text-muted-foreground mb-0.5">/ 100</p>
                  </div>
                  <p className="text-[10px] text-muted-foreground mt-1">{ai.productRiskLabel || 'Medium'}</p>
                  <div className="mt-2 pt-2 border-t border-dashed flex justify-between items-center">
                    <span className="text-[10px] text-muted-foreground">Exp Loss</span>
                    <span className="text-xs font-bold text-destructive">₹{ai.expectedRevenueLoss?.toLocaleString() || 0}</span>
                  </div>
               </div>
            </div>
         </div>
      </div>
    </div>
  );
}

export function AIProductInsightsList() {
  const { data, error, isLoading } = useSWR('/api/insights/products', fetcher);
  const [showAll, setShowAll] = useState(false);

  if (isLoading) {
    return <div className="text-sm text-muted-foreground animate-pulse">Loading products...</div>;
  }

  if (error || !data?.success || !data.data) {
    return <div className="text-sm text-destructive">Failed to load tracked products.</div>;
  }

  const products = data.data;
  const displayProducts = showAll ? products : products.slice(0, 3);

  if (products.length === 0) {
    return <div className="text-sm text-muted-foreground">No tracked products found. Add products to see AI insights.</div>;
  }

  return (
    <div className="space-y-4">
      {displayProducts.map((product: any) => (
        <ProductInsightRow key={product.id} product={product} />
      ))}
      
      {products.length > 3 && !showAll && (
        <button 
          onClick={() => setShowAll(true)}
          className="w-full py-4 text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-muted/50 rounded-xl border border-dashed transition-colors flex items-center justify-center gap-2"
        >
          View All {products.length} Products <ArrowRight className="w-4 h-4" />
        </button>
      )}
    </div>
  );
}
