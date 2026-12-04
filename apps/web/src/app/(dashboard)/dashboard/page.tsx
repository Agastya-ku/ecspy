import { apiClient } from "@/lib/api/client";
import { createClient } from "@/lib/supabase/server";
import { 
  Package, 
  Link as LinkIcon, 
  TrendingDown, 
  TrendingUp, 
  AlertCircle, 
  PackageCheck, 
  PackageX, 
  Package2 
} from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import Link from "next/link";

export default async function DashboardPage() {
  const analytics = await apiClient.analytics.getOverview();
  
  const supabase = await createClient();
  // Fetch real monitoring alerts, joining with products and competitors
  const { data: alerts } = await supabase
    .from('alerts')
    .select(`
      *,
      products (id, name, product_image),
      competitors (id, marketplace)
    `)
    .order('created_at', { ascending: false })
    .limit(6);

  return (
    <div className="space-y-8">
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
          <div className="text-2xl font-bold">{analytics.totalProducts}</div>
          <p className="text-xs text-muted-foreground">+2 added this week</p>
        </div>

        <div className="rounded-xl border bg-card text-card-foreground shadow-sm p-6 flex flex-col gap-2">
          <div className="flex flex-row items-center justify-between space-y-0 pb-2">
            <h3 className="tracking-tight text-sm font-medium">Tracked URLs</h3>
            <LinkIcon className="h-4 w-4 text-muted-foreground" />
          </div>
          <div className="text-2xl font-bold">{analytics.trackedUrls}</div>
          <p className="text-xs text-muted-foreground">Across multiple retailers</p>
        </div>

        <div className="rounded-xl border bg-card text-card-foreground shadow-sm p-6 flex flex-col gap-2">
          <div className="flex flex-row items-center justify-between space-y-0 pb-2">
            <h3 className="tracking-tight text-sm font-medium">Price Drops</h3>
            <TrendingDown className="h-4 w-4 text-primary" />
          </div>
          <div className="text-2xl font-bold">{analytics.priceDrops || 0}</div>
          <p className="text-xs text-muted-foreground">{analytics.priceIncreases || 0} increases today</p>
        </div>

        <div className="rounded-xl border bg-card text-card-foreground shadow-sm p-6 flex flex-col gap-2">
          <div className="flex flex-row items-center justify-between space-y-0 pb-2">
            <h3 className="tracking-tight text-sm font-medium">Active Alerts</h3>
            <AlertCircle className="h-4 w-4 text-destructive" />
          </div>
          <div className="text-2xl font-bold text-destructive">{analytics.activeAlerts}</div>
          <p className="text-xs text-muted-foreground">Requires your attention</p>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        <div className="rounded-xl border bg-card text-card-foreground shadow-sm col-span-4 min-h-[400px] flex flex-col">
          <div className="flex flex-col space-y-1.5 p-6">
            <h3 className="font-semibold leading-none tracking-tight">Market Price Trends</h3>
            <p className="text-sm text-muted-foreground">Average price fluctuations over the last 30 days.</p>
          </div>
          <div className="p-6 pt-0 flex-1 flex items-center justify-center border-t border-dashed m-6 mt-0 bg-muted/10 rounded-lg">
             <p className="text-muted-foreground text-sm font-medium">Chart Visualization Placeholder</p>
          </div>
        </div>

        {/* AI Insights / Recent Alerts */}
        <div className="rounded-xl border bg-card text-card-foreground shadow-sm col-span-3 flex flex-col">
          <div className="flex flex-col space-y-1.5 p-6 pb-4">
            <h3 className="font-semibold leading-none tracking-tight">Recent Alerts</h3>
            <p className="text-sm text-muted-foreground">Latest price and stock changes from competitors.</p>
          </div>
          
          <div className="px-6 pb-6 pt-0 flex-1 flex flex-col gap-3">
             {(!alerts || alerts.length === 0) ? (
                <div className="text-sm text-muted-foreground py-8 text-center border rounded-lg border-dashed">
                  No recent monitoring activity.
                </div>
             ) : (
                alerts.map((alert: any) => {
                  const product = alert.products;
                  const competitor = alert.competitors;
                  
                  let icon, iconBg, typeColor, alertTypeStr;
                  let changeText = '';
                  
                  if (alert.type === 'PRICE_DROP') {
                    icon = <TrendingDown className="h-4 w-4" />;
                    iconBg = 'bg-green-100 text-green-700';
                    typeColor = 'text-green-600';
                    alertTypeStr = 'Price Dropped';
                    changeText = `₹${alert.old_value} → ₹${alert.new_value}`;
                  } else if (alert.type === 'PRICE_INCREASE') {
                    icon = <TrendingUp className="h-4 w-4" />;
                    iconBg = 'bg-red-100 text-red-700';
                    typeColor = 'text-red-600';
                    alertTypeStr = 'Price Increased';
                    changeText = `₹${alert.old_value} → ₹${alert.new_value}`;
                  } else if (alert.type === 'BACK_IN_STOCK') {
                    icon = <PackageCheck className="h-4 w-4" />;
                    iconBg = 'bg-green-100 text-green-700';
                    typeColor = 'text-green-600';
                    alertTypeStr = 'Back In Stock';
                    changeText = 'Available Again';
                  } else if (alert.type === 'OUT_OF_STOCK') {
                    icon = <PackageX className="h-4 w-4" />;
                    iconBg = 'bg-orange-100 text-orange-700';
                    typeColor = 'text-orange-600';
                    alertTypeStr = 'Out Of Stock';
                    changeText = 'Unavailable';
                  } else {
                    icon = <AlertCircle className="h-4 w-4" />;
                    iconBg = 'bg-gray-100 text-gray-700';
                    typeColor = 'text-gray-600';
                    alertTypeStr = alert.type;
                    changeText = alert.description || '';
                  }

                  const timeAgo = formatDistanceToNow(new Date(alert.created_at), { addSuffix: true });

                  return (
                    <Link href={`/products/${product?.id}`} key={alert.id}>
                      <div className="flex items-start gap-3.5 p-3.5 rounded-xl border bg-card hover:bg-muted/50 transition-all cursor-pointer shadow-sm hover:shadow group">
                        
                        {/* 40x40 Product Image */}
                        <div className="w-10 h-10 shrink-0 bg-muted rounded-md border overflow-hidden flex items-center justify-center">
                          {product?.product_image ? (
                            <img src={product.product_image} alt={product.name} className="w-full h-full object-cover" />
                          ) : (
                            <Package2 className="w-5 h-5 text-muted-foreground/50" />
                          )}
                        </div>
                        
                        <div className="flex-1 min-w-0">
                          {/* Product Name */}
                          <h4 className="text-sm font-semibold text-foreground truncate group-hover:text-primary transition-colors">
                            {product?.name || 'Unknown Product'}
                          </h4>
                          
                          {/* Marketplace & Alert Type */}
                          <div className="flex items-center gap-1.5 mt-1 text-[13px] text-muted-foreground">
                            <span className="font-medium text-foreground/80">{competitor?.marketplace || 'Unknown Marketplace'}</span>
                            <span className="text-[10px]">•</span>
                            <span className={`font-medium ${typeColor}`}>{alertTypeStr}</span>
                          </div>
                          
                          {/* Change Info & Time */}
                          <div className="flex items-center justify-between mt-2">
                            <span className="text-[13px] font-bold text-foreground bg-muted/60 px-2 py-0.5 rounded-md border border-muted">
                              {changeText}
                            </span>
                            <span className="text-[11px] text-muted-foreground font-medium">
                              {timeAgo}
                            </span>
                          </div>
                        </div>

                        {/* Status Icon */}
                        <div className={`p-1.5 shrink-0 rounded-full ${iconBg}`}>
                          {icon}
                        </div>
                        
                      </div>
                    </Link>
                  );
                })
             )}
          </div>
        </div>
      </div>
    </div>
  );
}
