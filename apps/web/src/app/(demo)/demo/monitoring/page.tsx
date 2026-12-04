"use client";

import { useDemoStore } from "@/store/demo.store";
import { AlertCircle, CheckCircle2, TrendingDown } from "lucide-react";

export default function DemoMonitoringPage() {
  const { alerts } = useDemoStore();

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Monitoring Engine</h1>
        <p className="text-muted-foreground mt-2">Real-time alerts and engine health.</p>
      </div>

      <div className="rounded-xl border bg-card p-6 flex items-center justify-between shadow-sm">
        <div className="flex items-center gap-4">
          <div className="w-3 h-3 rounded-full bg-green-500 animate-pulse" />
          <div>
            <h3 className="font-semibold text-lg">Engine Status: Healthy</h3>
            <p className="text-sm text-muted-foreground">All nodes operating normally. Last scan completed 4 mins ago.</p>
          </div>
        </div>
      </div>

      <div className="rounded-xl border bg-card text-card-foreground shadow-sm">
        <div className="p-4 border-b">
          <h3 className="font-semibold">Recent Alerts</h3>
        </div>
        <div className="relative w-full overflow-auto">
          <table className="w-full caption-bottom text-sm">
            <thead className="[&_tr]:border-b">
              <tr className="border-b transition-colors hover:bg-muted/50">
                <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground">Type</th>
                <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground">Product</th>
                <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground">Retailer</th>
                <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground">Details</th>
                <th className="h-12 px-4 text-right align-middle font-medium text-muted-foreground">Time</th>
              </tr>
            </thead>
            <tbody className="[&_tr:last-child]:border-0">
              {alerts.map((alert) => (
                <tr key={alert.id} className="border-b transition-colors hover:bg-muted/50">
                  <td className="p-4 align-middle">
                    <div className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold
                      ${alert.type.includes('dropped') ? 'bg-primary/10 text-primary' : ''}
                      ${alert.type.includes('Stock') ? 'bg-green-500/10 text-green-600' : ''}
                      ${alert.type.includes('increased') ? 'bg-destructive/10 text-destructive' : ''}
                    `}>
                      {alert.type.includes('dropped') && <TrendingDown className="w-3 h-3" />}
                      {alert.type.includes('Stock') && <CheckCircle2 className="w-3 h-3" />}
                      {alert.type.includes('increased') && <AlertCircle className="w-3 h-3" />}
                      {alert.type}
                    </div>
                  </td>
                  <td className="p-4 align-middle font-medium">{alert.product}</td>
                  <td className="p-4 align-middle">{alert.store}</td>
                  <td className="p-4 align-middle">{alert.message}</td>
                  <td className="p-4 align-middle text-right text-muted-foreground">{alert.time}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
