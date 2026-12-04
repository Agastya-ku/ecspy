import { apiClient } from "@/lib/api/client";
import { Search, MoreHorizontal, ExternalLink, Image as ImageIcon } from "lucide-react";
import AddProductButton from "./AddProductButton";
import BulkImportButton from "./BulkImportButton";
import DeleteProductButton from "./DeleteProductButton";
import ProductThumbnail from "./ProductThumbnail";
import ProductSizeBadge from "./ProductSizeBadge";

export default async function ProductsPage() {
  const products = await apiClient.products.list();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Products</h1>
          <p className="text-muted-foreground mt-2">Manage your tracked products and SKUs.</p>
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
          <BulkImportButton />
          <AddProductButton />
        </div>
      </div>

      <div className="rounded-xl border bg-card text-card-foreground shadow-sm">
        <div className="p-4 border-b flex items-center gap-4">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input 
              type="text" 
              placeholder="Search products..." 
              className="flex h-10 w-full rounded-md border border-input bg-background pl-10 pr-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
            />
          </div>
        </div>
        
        <div className="relative w-full overflow-auto">
          <table className="w-full caption-bottom text-sm">
            <thead className="[&_tr]:border-b">
              <tr className="border-b transition-colors hover:bg-muted/50 data-[state=selected]:bg-muted">
                <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground">Product Details</th>
                <th className="h-12 px-4 text-right align-middle font-medium text-muted-foreground">Base Price</th>
                <th className="h-12 px-4 text-center align-middle font-medium text-muted-foreground">Competitors</th>
                <th className="h-12 px-4 text-right align-middle font-medium text-muted-foreground">Avg Market</th>
                <th className="h-12 px-4 text-right align-middle font-medium text-muted-foreground">Lowest</th>
                <th className="h-12 px-4 text-right align-middle font-medium text-muted-foreground">Highest</th>
                <th className="h-12 px-4 text-right align-middle font-medium text-muted-foreground">Next Scan</th>
                <th className="h-12 px-4 text-right align-middle font-medium text-muted-foreground">Actions</th>
              </tr>
            </thead>
            <tbody className="[&_tr:last-child]:border-0">
              {products?.map((product: any) => {
                const comps = product.competitors || [];
                const prices = comps.map((c: any) => c.current_price).filter((p: number | null) => p !== null) as number[];
                const lowest = prices.length > 0 ? Math.min(...prices) : null;
                const highest = prices.length > 0 ? Math.max(...prices) : null;
                const avg = prices.length > 0 ? Math.round(prices.reduce((a,b) => a+b, 0) / prices.length) : null;
                const totalComps = comps.length;
                const basePrice = product.current_price || product.base_price;
                const prefix = product.currency === 'INR' ? '₹' : '$';
                
                let nextScanStr = 'Not Scheduled';
                if (product.next_scan_at) {
                  const d = new Date(product.next_scan_at);
                  const diff = d.getTime() - Date.now();
                  if (diff < 0) nextScanStr = 'Running soon...';
                  else if (diff < 3600000) nextScanStr = `In ${Math.ceil(diff/60000)}m`;
                  else nextScanStr = `In ${Math.round(diff/3600000)}h`;
                }

                return (
                <tr key={product.id} className="border-b transition-colors hover:bg-muted/50 data-[state=selected]:bg-muted">
                  <td className="p-4 align-middle font-medium">
                    <div className="flex items-center gap-4">
                      {/* Product Thumbnail */}
                      <div className="flex-shrink-0 w-[50px] h-[50px] rounded-md border bg-muted overflow-hidden">
                        {(product.image || product.product_image) ? (
                          <a href={product.product_url || '#'} target="_blank" rel="noopener noreferrer" className="w-full h-full block relative group">
                            <ProductThumbnail src={product.image || product.product_image} alt={product.name} />
                          </a>
                        ) : (
                          <div className="w-full h-full flex items-center justify-center bg-muted text-muted-foreground">
                            <ImageIcon className="w-5 h-5 opacity-50" />
                          </div>
                        )}
                      </div>
                      
                      {/* Product Info */}
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <span className="truncate block" title={product.name}>{product.name}</span>
                          {product.product_url && (
                            <a href={product.product_url} target="_blank" rel="noopener noreferrer" className="text-muted-foreground hover:text-primary transition-colors flex-shrink-0" title="View Source Product">
                              <ExternalLink className="w-3.5 h-3.5" />
                            </a>
                          )}
                        </div>
                        <div className="flex items-center gap-2 text-xs font-normal text-muted-foreground mt-0.5 flex-wrap">
                          <span>SKU: {product.sku || 'N/A'}</span>
                          <span className="text-muted-foreground/30">•</span>
                          <ProductSizeBadge
                            productId={product.id}
                            initialSize={product.size || product.variant_size}
                            productName={product.name}
                          />
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="p-4 align-middle text-right">
                    {prefix}{basePrice?.toLocaleString() || '---'}
                  </td>
                  <td className="p-4 align-middle text-center">
                    <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-muted text-xs font-medium">
                      {totalComps}
                    </span>
                  </td>
                  <td className="p-4 align-middle text-right font-medium">
                    {avg !== null ? `${prefix}${avg.toLocaleString()}` : '---'}
                    {avg !== null && basePrice && (
                      <span className={`block text-xs mt-0.5 ${avg < basePrice ? 'text-destructive' : 'text-green-500'}`}>
                        {avg < basePrice ? '-' : '+'}{Math.abs(avg - basePrice).toLocaleString()} diff
                      </span>
                    )}
                  </td>
                  <td className="p-4 align-middle text-right text-muted-foreground">
                    {lowest !== null ? `${prefix}${lowest.toLocaleString()}` : '---'}
                  </td>
                  <td className="p-4 align-middle text-right text-muted-foreground">
                    {highest !== null ? `${prefix}${highest.toLocaleString()}` : '---'}
                  </td>
                  <td className="p-4 align-middle text-right text-xs text-muted-foreground">
                    {nextScanStr}
                  </td>

                  <td className="p-4 align-middle text-right flex justify-end gap-2">
                    <button className="p-2 hover:bg-muted rounded-md transition-colors" title="Edit">
                      <MoreHorizontal className="h-4 w-4 text-muted-foreground" />
                    </button>
                    <DeleteProductButton id={product.id} />
                  </td>
                </tr>
                );
              })}
              {(!products || products.length === 0) && (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-muted-foreground">
                    No products found. Add one to get started.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
