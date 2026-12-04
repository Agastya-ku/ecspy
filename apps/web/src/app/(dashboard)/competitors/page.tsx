import { apiClient } from "@/lib/api/client";
import { ExternalLink, TrendingDown, TrendingUp, Minus } from "lucide-react";
import AddCompetitorModal from "./AddCompetitorModal";
import BulkCompetitorImportButton from "./BulkCompetitorImportButton";
import ScanNowButton from "./ScanNowButton";
import DeleteCompetitorButton from "./DeleteCompetitorButton";
import TrackedVariantBadge from "./TrackedVariantBadge";

import { formatDistanceToNow } from "date-fns";

function getMarketplaceLogo(storeName: string) {
  const domains: Record<string, string> = {
    'amazon': 'https://logo.clearbit.com/amazon.in',
    'flipkart': 'https://logo.clearbit.com/flipkart.com',
    'myntra': 'https://logo.clearbit.com/myntra.com',
    'ajio': 'https://logo.clearbit.com/ajio.com',
    'nykaa': 'https://logo.clearbit.com/nykaa.com',
    'meesho': 'https://logo.clearbit.com/meesho.com'
  };
  
  const key = Object.keys(domains).find(k => storeName.toLowerCase().includes(k));
  return key ? domains[key] : null;
}

export default async function CompetitorsPage() {
  const competitors = await apiClient.competitors.listAll();
  const products = await apiClient.products.list();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Competitor Sources</h1>
          <p className="text-muted-foreground mt-2">Manage tracked URLs for all your products.</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 mr-2">
            <a href="https://www.amazon.in/" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-sm font-medium px-3 py-2 rounded-md bg-background hover:bg-muted text-muted-foreground hover:text-foreground transition-colors border shadow-sm" title="Open Amazon India">
              <span className="w-2 h-2 rounded-full bg-slate-900 dark:bg-white"></span>
              Amazon
            </a>
            <a href="https://www.flipkart.com/" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-sm font-medium px-3 py-2 rounded-md bg-background hover:bg-muted text-muted-foreground hover:text-foreground transition-colors border shadow-sm" title="Open Flipkart">
              <span className="w-2 h-2 rounded-full bg-yellow-400"></span>
              Flipkart
            </a>
          </div>
          <BulkCompetitorImportButton products={products} />
          <AddCompetitorModal products={products} />
        </div>
      </div>

      <div className="grid gap-6">
        {competitors?.map((comp: any) => {
          const logo = getMarketplaceLogo(comp.store_name);
          const priceDiff = (comp.current_price || 0) - (comp.previous_price || comp.current_price || 0);
          const pctChange = comp.previous_price ? ((priceDiff / comp.previous_price) * 100).toFixed(1) : 0;
          const direction = priceDiff > 0 ? 'UP' : priceDiff < 0 ? 'DOWN' : 'UNCHANGED';
          
          let nextScanStr = 'Not Scheduled';
          if (comp.products?.next_scan_at) {
            const d = new Date(comp.products.next_scan_at);
            const diff = d.getTime() - Date.now();
            if (diff < 0) nextScanStr = 'Running soon...';
            else if (diff < 3600000) nextScanStr = `In ${Math.ceil(diff/60000)}m`;
            else nextScanStr = `In ${Math.round(diff/3600000)}h`;
          }

          // Fetch latest seller from history
          let seller = 'Unknown Seller';
          if (comp.price_history && comp.price_history.length > 0) {
            const sortedHistory = comp.price_history.sort((a: any, b: any) => new Date(b.checked_at).getTime() - new Date(a.checked_at).getTime());
            seller = sortedHistory[0].seller || 'Unknown Seller';
          }
          
          return (
            <div key={comp.id} className="rounded-xl border bg-card text-card-foreground shadow-sm flex items-center justify-between p-6">
              <div className="flex items-center gap-6">
                <div className="relative">
                  {comp.image ? (
                    <img src={comp.image} alt={comp.title} className="w-16 h-16 rounded-md object-cover border" />
                  ) : (
                    <div className="w-16 h-16 rounded-md bg-muted flex items-center justify-center font-bold text-muted-foreground text-xs uppercase tracking-wider">
                      IMG
                    </div>
                  )}
                  {logo && (
                    <img src={logo} alt={comp.store_name} className="absolute -bottom-2 -right-2 w-8 h-8 rounded-full border-2 border-background object-cover bg-white shadow-sm" />
                  )}
                </div>
                
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold text-lg capitalize flex items-center gap-2">
                      {comp.store_name.replace('.com', '').replace('.in', '')}
                      <span className="relative flex h-2.5 w-2.5" title="Live Monitoring Active">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-green-500"></span>
                      </span>
                    </h3>
                    <a href={comp.competitor_url} target="_blank" rel="noopener noreferrer" className="text-muted-foreground hover:text-primary transition-colors">
                      <ExternalLink className="h-4 w-4" />
                    </a>
                    {comp.match_score >= 90 && (
                      <span className="bg-green-100 text-green-800 text-xs px-2 py-0.5 rounded-full font-medium ml-2">
                        {comp.match_score}% Match
                      </span>
                    )}
                  </div>
                  <p className="text-sm font-medium mt-1 truncate max-w-md" title={comp.title}>{comp.title || 'Unknown Title'}</p>
                  <p className="text-xs text-muted-foreground truncate max-w-md mt-1">Matched against: {comp.products?.name}</p>
                  <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
                    <span>Seller: <strong className="text-foreground">{seller}</strong></span>
                    <span>Last Updated: <strong className="text-foreground">{comp.last_checked ? `${formatDistanceToNow(new Date(comp.last_checked))} ago` : 'Never'}</strong></span>
                    <span>Next Scan: <strong className="text-foreground">{nextScanStr}</strong></span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-8">
                <div className="text-right">
                  <p className="text-sm text-muted-foreground">Previous</p>
                  <p className="text-lg font-medium text-muted-foreground line-through">
                    {comp.currency === 'INR' ? '₹' : '$'}
                    {comp.previous_price?.toLocaleString() || '---'}
                  </p>
                </div>

                <div className="text-right">
                  <p className="text-sm text-muted-foreground">Current Price</p>
                  <div className="flex items-center gap-2 justify-end">
                    <p className="text-2xl font-bold">
                      {comp.currency === 'INR' ? '₹' : '$'}
                      {comp.current_price?.toLocaleString() || '---'}
                    </p>
                    {direction === 'DOWN' && <span className="flex items-center text-xs font-semibold text-green-600 bg-green-50 px-1.5 py-0.5 rounded"><TrendingDown className="w-3 h-3 mr-1" />{Math.abs(Number(pctChange))}%</span>}
                    {direction === 'UP' && <span className="flex items-center text-xs font-semibold text-red-600 bg-red-50 px-1.5 py-0.5 rounded"><TrendingUp className="w-3 h-3 mr-1" />{Math.abs(Number(pctChange))}%</span>}
                    {direction === 'UNCHANGED' && <span className="flex items-center text-xs font-semibold text-muted-foreground bg-muted px-1.5 py-0.5 rounded"><Minus className="w-3 h-3 mr-1" />0%</span>}
                  </div>
                </div>

                <div className="px-4 min-w-[140px] max-w-[200px] flex flex-col justify-center">
                  <TrackedVariantBadge
                    competitorId={comp.id}
                    initialVariant={comp.tracked_variant}
                    productName={comp.products?.name}
                    competitorTitle={comp.title}
                  />
                </div>

                <div className="text-right">
                  <p className="text-sm text-muted-foreground">Status</p>
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold mt-1 ${
                      comp.stock_status === 'IN_STOCK' ? 'bg-green-100 text-green-800' :
                      comp.stock_status === 'LOW_STOCK' ? 'bg-yellow-100 text-yellow-800' :
                      comp.stock_status === 'VARIANT_UNAVAILABLE' ? 'bg-orange-100 text-orange-800' :
                      'bg-red-100 text-red-800'
                    }`}>
                      {comp.stock_status?.replace('_', ' ') || 'UNKNOWN'}
                  </span>
                </div>
                
                <div className="ml-4 flex items-center border-l pl-4">
                  <ScanNowButton competitorId={comp.id} productId={comp.product_id} />
                  <DeleteCompetitorButton competitorId={comp.id} />
                </div>
              </div>
            </div>
          );
        })}
        {(!competitors || competitors.length === 0) && (
          <div className="text-center py-12 border rounded-xl border-dashed bg-muted/20">
            <p className="text-muted-foreground font-medium">
              {products && products.length > 0 
                ? 'No competitor URLs tracked yet. Click "Add Competitor URL" at the top right to start tracking!' 
                : 'No competitor URLs tracked yet. Add a product in the Products tab first to begin tracking.'}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
