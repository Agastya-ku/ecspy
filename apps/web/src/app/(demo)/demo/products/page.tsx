"use client";

import { useDemoStore } from "@/store/demo.store";
import { Search, ExternalLink, Package, Plus, X, Trash2 } from "lucide-react";
import { useState } from "react";

export default function DemoProductsPage() {
  const { products, addProduct, deleteProduct } = useDemoStore();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [name, setName] = useState("");
  const [sku, setSku] = useState("");
  const [storeName, setStoreName] = useState("Amazon");
  const [price, setPrice] = useState("");
  const [search, setSearch] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !price) return;

    const numPrice = parseFloat(price) || 0;
    
    // Add random helper metrics for demo purposes
    addProduct({
      name,
      sku: sku || `SKU-${Math.floor(Math.random() * 9000 + 1000)}`,
      store_name: storeName,
      current_price: numPrice,
      currency: "INR",
      competitors_count: Math.floor(Math.random() * 4) + 1,
      avg_market: Math.round(numPrice * (0.95 + Math.random() * 0.1)),
      lowest_price: Math.round(numPrice * 0.9),
      highest_price: Math.round(numPrice * 1.1),
    });

    // Reset fields
    setName("");
    setSku("");
    setPrice("");
    setStoreName("Amazon");
    setIsModalOpen(false);
  };

  const filteredProducts = products.filter(p => 
    p.name.toLowerCase().includes(search.toLowerCase()) || 
    p.sku.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Products</h1>
          <p className="text-muted-foreground mt-2">Manage your tracked products and SKUs.</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="bg-primary text-primary-foreground font-semibold px-4 py-2 rounded-md hover:bg-primary/90 transition-colors flex items-center gap-2"
        >
          <Plus className="w-4 h-4" /> Add Product
        </button>
      </div>

      <div className="rounded-xl border bg-card text-card-foreground shadow-sm">
        <div className="p-4 border-b flex items-center gap-4">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input 
              type="text" 
              placeholder="Search products..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="flex h-10 w-full rounded-md border border-input bg-background pl-10 pr-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            />
          </div>
        </div>
        
        <div className="relative w-full overflow-auto">
          {filteredProducts.length === 0 ? (
            <div className="py-12 text-center text-muted-foreground">
              No products found. Click "Add Product" to add one!
            </div>
          ) : (
            <table className="w-full caption-bottom text-sm">
              <thead className="[&_tr]:border-b">
                <tr className="border-b transition-colors hover:bg-muted/50">
                  <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground">Product Details</th>
                  <th className="h-12 px-4 text-right align-middle font-medium text-muted-foreground">Base Price</th>
                  <th className="h-12 px-4 text-center align-middle font-medium text-muted-foreground">Competitors</th>
                  <th className="h-12 px-4 text-right align-middle font-medium text-muted-foreground">Avg Market</th>
                  <th className="h-12 px-4 text-right align-middle font-medium text-muted-foreground">Lowest</th>
                  <th className="h-12 px-4 text-right align-middle font-medium text-muted-foreground">Highest</th>
                  <th className="h-12 px-4 text-right align-middle font-medium text-muted-foreground">Actions</th>
                </tr>
              </thead>
              <tbody className="[&_tr:last-child]:border-0">
                {filteredProducts.map((product) => {
                  const prefix = product.currency === 'INR' ? '₹' : '$';
                  const diff = product.avg_market - product.current_price;
                  const isPositive = diff >= 0;

                  return (
                    <tr key={product.id} className="border-b transition-colors hover:bg-muted/50">
                      <td className="p-4 align-middle font-medium">
                        <div className="flex items-center gap-3">
                          {product.image ? (
                            <img src={product.image} alt={product.name} className="w-10 h-10 rounded object-cover border" />
                          ) : (
                            <div className="w-10 h-10 rounded bg-muted flex items-center justify-center">
                              <Package className="w-5 h-5 text-muted-foreground" />
                            </div>
                          )}
                          <div>
                            <div className="flex items-center gap-2">
                              {product.name}
                              <a href="#" onClick={(e) => e.preventDefault()} className="text-muted-foreground hover:text-primary transition-colors" title="View Source Product">
                                <ExternalLink className="w-3.5 h-3.5" />
                              </a>
                            </div>
                            <div className="flex items-center gap-2 text-xs font-normal text-muted-foreground mt-0.5 flex-wrap">
                              <span>SKU: {product.sku || 'N/A'}</span>
                              <span className="text-muted-foreground/30">•</span>
                              <span className="inline-flex items-center gap-1">
                                Size: <span className="font-medium text-foreground bg-muted px-1.5 py-0.5 rounded text-[11px] border border-border/50">{product.size || product.variant_size || (product.name ? (product.name.match(/Size[:\s-]+([A-Za-z0-9\/\.]+)/i)?.[1] || product.name.match(/\b(XXS|XS|S|M|L|XL|2XL|3XL|4XL|XXL|XXXL|[3-4][0-6])\b/i)?.[1]) : null) || 'N/A'}</span>
                              </span>
                              <span className="text-muted-foreground/30">•</span>
                              <span>Source: {product.store_name}</span>
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="p-4 align-middle text-right">
                        {prefix}{product.current_price.toLocaleString()}
                      </td>
                      <td className="p-4 align-middle text-center">
                        <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-muted text-xs font-medium">
                          {product.competitors_count}
                        </span>
                      </td>
                      <td className="p-4 align-middle text-right font-medium">
                        {prefix}{product.avg_market.toLocaleString()}
                        <span className={`block text-xs mt-0.5 ${!isPositive ? 'text-destructive' : 'text-green-500'}`}>
                          {isPositive ? '+' : '-'}{Math.abs(diff).toLocaleString()} diff
                        </span>
                      </td>
                      <td className="p-4 align-middle text-right text-muted-foreground">
                        {prefix}{product.lowest_price.toLocaleString()}
                      </td>
                      <td className="p-4 align-middle text-right text-muted-foreground">
                        {prefix}{product.highest_price.toLocaleString()}
                      </td>
                      <td className="p-4 align-middle text-right">
                        <button 
                          onClick={() => deleteProduct(product.id)}
                          className="p-2 hover:bg-destructive/10 hover:text-destructive rounded-md transition-colors text-muted-foreground inline-flex items-center" 
                          title="Delete Product"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Add Product Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-card border rounded-xl shadow-xl max-w-md w-full overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="p-6 border-b flex items-center justify-between">
              <h2 className="text-xl font-bold tracking-tight">Add New Product</h2>
              <button 
                onClick={() => setIsModalOpen(false)}
                className="p-1 hover:bg-muted rounded-md transition-colors text-muted-foreground"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1.5" htmlFor="prod-name">Product Name</label>
                <input 
                  id="prod-name"
                  type="text" 
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3 py-2 border rounded-md bg-background focus:outline-none focus:ring-2 focus:ring-primary/50"
                  placeholder="e.g. Apple iPhone 15"
                />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1.5" htmlFor="prod-sku">SKU (Optional)</label>
                  <input 
                    id="prod-sku"
                    type="text" 
                    value={sku}
                    onChange={(e) => setSku(e.target.value)}
                    className="w-full px-3 py-2 border rounded-md bg-background focus:outline-none focus:ring-2 focus:ring-primary/50"
                    placeholder="e.g. IPHONE15-128"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1.5" htmlFor="prod-store">Source Store</label>
                  <select 
                    id="prod-store"
                    value={storeName}
                    onChange={(e) => setStoreName(e.target.value)}
                    className="w-full px-3 py-2 border rounded-md bg-background focus:outline-none focus:ring-2 focus:ring-primary/50"
                  >
                    <option value="Amazon">Amazon</option>
                    <option value="Flipkart">Flipkart</option>
                    <option value="Myntra">Myntra</option>
                    <option value="RelianceDigital">Reliance Digital</option>
                    <option value="Ajio">Ajio</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1.5" htmlFor="prod-price">Base Price (INR)</label>
                <input 
                  id="prod-price"
                  type="number" 
                  required
                  min="0"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  className="w-full px-3 py-2 border rounded-md bg-background focus:outline-none focus:ring-2 focus:ring-primary/50"
                  placeholder="e.g. 64999"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t">
                <button 
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 border rounded-md hover:bg-muted transition-colors text-sm font-semibold"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90 transition-colors text-sm font-semibold"
                >
                  Save Product
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
