"use client";

import useSWR from 'swr';
import { Loader2, RotateCcw, AlertTriangle } from 'lucide-react';
import { useState } from 'react';

const fetcher = (url: string) => fetch(url).then(res => res.json());

export default function PricingHistoryPage() {
  const { data, error, mutate } = useSWR('/api/pricing/history', fetcher);
  const logs = data?.logs || [];
  const isLoading = !data && !error;

  const [rollingBack, setRollingBack] = useState<string | null>(null);

  const handleRollback = async (id: string) => {
    setRollingBack(id);
    try {
      await fetch('/api/pricing/rollback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ logId: id })
      });
      mutate();
    } catch (e) {
      console.error(e);
    } finally {
      setRollingBack(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-card border rounded-lg overflow-hidden shadow-sm">
        {isLoading ? (
          <div className="p-12 flex justify-center text-muted-foreground"><Loader2 className="w-8 h-8 animate-spin" /></div>
        ) : logs.length === 0 ? (
          <div className="p-12 text-center text-muted-foreground border-dashed border-2 m-6 rounded-lg">
            No price changes recorded yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-muted/40 text-muted-foreground text-xs uppercase">
                <tr>
                  <th className="px-6 py-4 font-semibold">Date & Time</th>
                  <th className="px-6 py-4 font-semibold">Product</th>
                  <th className="px-6 py-4 font-semibold">Price Change</th>
                  <th className="px-6 py-4 font-semibold">Reason</th>
                  <th className="px-6 py-4 font-semibold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y border-t">
                {logs.map((log: any) => (
                  <tr key={log.id} className={`hover:bg-muted/20 transition-colors ${log.rolled_back ? 'opacity-50' : ''}`}>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="font-medium text-foreground">
                        {new Date(log.created_at).toLocaleDateString(undefined, { dateStyle: 'medium' })}
                      </div>
                      <div className="text-xs text-muted-foreground mt-0.5">
                        {new Date(log.created_at).toLocaleTimeString(undefined, { timeStyle: 'short' })}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="font-medium">{log.product?.name || 'Unknown Product'}</div>
                      <div className="text-xs text-muted-foreground mt-0.5">{log.product?.sku || 'No SKU'}</div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <span className="line-through text-muted-foreground">${log.old_price}</span>
                        <span className="font-bold">${log.new_price}</span>
                      </div>
                      <div className="text-[10px] uppercase font-bold mt-1">
                        {Number(log.new_price) > Number(log.old_price) ? (
                          <span className="text-green-600">Increased</span>
                        ) : Number(log.new_price) < Number(log.old_price) ? (
                          <span className="text-red-600">Decreased</span>
                        ) : (
                          <span className="text-gray-500">Unchanged</span>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <p className="max-w-xs truncate text-xs text-muted-foreground" title={log.reason}>{log.reason}</p>
                    </td>
                    <td className="px-6 py-4 text-right">
                      {log.rolled_back ? (
                        <span className="text-xs font-semibold text-orange-600 bg-orange-500/10 px-2 py-1 rounded">Rolled Back</span>
                      ) : (
                        <button 
                           onClick={() => handleRollback(log.id)}
                           disabled={rollingBack === log.id}
                           className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-secondary text-secondary-foreground hover:bg-secondary/80 rounded transition-colors disabled:opacity-50"
                        >
                          {rollingBack === log.id ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <RotateCcw className="w-3.5 h-3.5" />}
                          Rollback
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
