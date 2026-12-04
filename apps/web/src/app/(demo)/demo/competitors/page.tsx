"use client";

import { useDemoStore } from "@/store/demo.store";
import { Search, ExternalLink, Package } from "lucide-react";

export default function DemoCompetitorsPage() {
  const { products } = useDemoStore();
  // Generate dummy competitors for the products
  const competitors = products.flatMap((p, i) => [
    { id: `${p.id}-c1`, product: p.name, image: p.image, store: 'Amazon', price: p.current_price, status: 'In Stock', lastScraped: '10 mins ago' },
    { id: `${p.id}-c2`, product: p.name, image: p.image, store: 'Flipkart', price: p.current_price + (i % 2 === 0 ? 50 : -50), status: 'In Stock', lastScraped: '15 mins ago' },
  ]);

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Competitor Sources</h1>
          <p className="text-muted-foreground mt-2">Manage tracking URLs for individual competitors.</p>
        </div>
        <button className="bg-primary text-primary-foreground font-semibold px-4 py-2 rounded-md hover:bg-primary/90 transition-colors">
          Add Competitor
        </button>
      </div>

      <div className="rounded-xl border bg-card text-card-foreground shadow-sm">
        <div className="relative w-full overflow-auto">
          <table className="w-full caption-bottom text-sm">
            <thead className="[&_tr]:border-b">
              <tr className="border-b transition-colors hover:bg-muted/50">
                <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground">Retailer</th>
                <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground">Product</th>
                <th className="h-12 px-4 text-right align-middle font-medium text-muted-foreground">Price</th>
                <th className="h-12 px-4 text-right align-middle font-medium text-muted-foreground">Status</th>
                <th className="h-12 px-4 text-right align-middle font-medium text-muted-foreground">Last Check</th>
              </tr>
            </thead>
            <tbody className="[&_tr:last-child]:border-0">
              {competitors.slice(0, 10).map((comp) => (
                <tr key={comp.id} className="border-b transition-colors hover:bg-muted/50">
                  <td className="p-4 align-middle font-medium flex items-center gap-2">
                    {comp.store}
                    <a href="#" onClick={(e) => e.preventDefault()} className="text-muted-foreground hover:text-primary transition-colors">
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </td>
                  <td className="p-4 align-middle">
                    <div className="flex items-center gap-3">
                      {comp.image ? (
                        <img src={comp.image} alt={comp.product} className="w-8 h-8 rounded object-cover border" />
                      ) : (
                        <div className="w-8 h-8 rounded bg-muted flex items-center justify-center">
                          <Package className="w-4 h-4 text-muted-foreground" />
                        </div>
                      )}
                      <span className="text-sm font-medium">{comp.product}</span>
                    </div>
                  </td>
                  <td className="p-4 align-middle text-right">₹{comp.price.toLocaleString()}</td>
                  <td className="p-4 align-middle text-right text-green-500 font-medium">{comp.status}</td>
                  <td className="p-4 align-middle text-right text-muted-foreground">{comp.lastScraped}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
