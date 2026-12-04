"use client";

import { useState } from "react";
import useSWR, { mutate } from "swr";
import { format } from "date-fns";
import { Download, FileText, Search, Filter, AlertCircle, AlertTriangle, Info, Bell, Trash2, CheckCircle2 } from "lucide-react";

const fetcher = (url: string) => fetch(url).then(res => res.json());

export default function NotificationHistoryPage() {
  const [page, setPage] = useState(0);
  const limit = 20;
  const url = `/api/alerts?limit=${limit}&offset=${page * limit}&archived=true`;
  const { data, isLoading } = useSWR(url, fetcher);

  const notifications = data?.notifications || [];

  const getSeverityBadge = (severity: string) => {
    switch(severity?.toUpperCase()) {
      case 'CRITICAL': return <span className="px-2 py-1 rounded bg-destructive/10 text-destructive text-xs font-semibold flex items-center gap-1"><AlertCircle className="w-3 h-3"/> Critical</span>;
      case 'HIGH': return <span className="px-2 py-1 rounded bg-orange-500/10 text-orange-600 text-xs font-semibold flex items-center gap-1"><AlertTriangle className="w-3 h-3"/> High</span>;
      case 'MEDIUM': return <span className="px-2 py-1 rounded bg-blue-500/10 text-blue-600 text-xs font-semibold flex items-center gap-1"><Info className="w-3 h-3"/> Medium</span>;
      default: return <span className="px-2 py-1 rounded bg-muted text-muted-foreground text-xs font-semibold">Low</span>;
    }
  };

  const handleExportCSV = () => {
    const headers = ['Date', 'Type', 'Severity', 'Title', 'Product', 'Marketplace', 'Status'];
    const rows = notifications.map((n: any) => [
      new Date(n.created_at).toISOString(),
      n.type,
      n.severity,
      `"${n.title}"`,
      `"${n.metadata?.productName || ''}"`,
      n.marketplace || '',
      n.read_status
    ]);
    
    const csvContent = "data:text/csv;charset=utf-8," + [headers.join(','), ...rows.map((r: any[]) => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "notification_history.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleMarkRead = async (id: string) => {
    try {
      await fetch('/api/alerts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'mark_read', notificationIds: [id] })
      });
      mutate(url);
    } catch (e) {
      console.error(e);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this notification?")) return;
    try {
      await fetch('/api/alerts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'delete', notificationIds: [id] })
      });
      mutate(url);
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Notification History</h1>
          <p className="text-muted-foreground mt-1 text-sm">Review, search, and export past alerts and AI recommendations.</p>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={handleExportCSV} className="bg-secondary text-secondary-foreground px-4 py-2 rounded-lg text-sm font-medium hover:bg-secondary/80 transition-colors flex items-center gap-2">
            <Download className="w-4 h-4" /> Export CSV
          </button>
          <button className="border border-input bg-background px-4 py-2 rounded-lg text-sm font-medium hover:bg-muted transition-colors flex items-center gap-2">
            <FileText className="w-4 h-4" /> Export PDF
          </button>
        </div>
      </div>

      <div className="bg-card border rounded-xl overflow-hidden shadow-sm flex flex-col">
        <div className="p-4 border-b bg-muted/20 flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input 
              type="text" 
              placeholder="Search notifications, products..." 
              className="w-full pl-9 pr-4 py-2 rounded-lg border bg-background text-sm"
            />
          </div>
          <div className="flex gap-2">
            <button className="px-3 py-2 border rounded-lg bg-background text-sm font-medium flex items-center gap-2 hover:bg-muted">
              <Filter className="w-4 h-4" /> Filters
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-muted/40 text-muted-foreground text-xs uppercase">
              <tr>
                <th className="px-6 py-3 font-semibold">Date & Time</th>
                <th className="px-6 py-3 font-semibold">Severity</th>
                <th className="px-6 py-3 font-semibold">Event Details</th>
                <th className="px-6 py-3 font-semibold">Product</th>
                <th className="px-6 py-3 font-semibold">Delivery Status</th>
                <th className="px-6 py-3 font-semibold text-center">Read State</th>
                <th className="px-6 py-3 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y border-t">
              {isLoading ? (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-muted-foreground">Loading history...</td>
                </tr>
              ) : notifications.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center">
                    <div className="flex flex-col items-center justify-center">
                      <Bell className="w-8 h-8 mb-3 text-muted-foreground/30" />
                      <p className="font-medium text-foreground">No history found</p>
                      <p className="text-muted-foreground text-xs mt-1">There are no notifications matching your criteria.</p>
                    </div>
                  </td>
                </tr>
              ) : (
                notifications.map((n: any) => (
                  <tr key={n.id} className="hover:bg-muted/20 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap text-muted-foreground">
                      <p className="font-medium text-foreground">{format(new Date(n.created_at), "MMM d, yyyy")}</p>
                      <p className="text-xs">{format(new Date(n.created_at), "h:mm a")}</p>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {getSeverityBadge(n.severity)}
                    </td>
                    <td className="px-6 py-4 min-w-[300px]">
                      <p className="font-medium text-foreground">{n.title}</p>
                      <p className="text-muted-foreground text-xs mt-0.5 truncate max-w-md">{n.description || n.ai_summary}</p>
                    </td>
                    <td className="px-6 py-4">
                      {n.metadata?.productName ? (
                        <>
                          <p className="text-foreground font-medium truncate max-w-[200px]">{n.metadata.productName}</p>
                          {n.marketplace && <span className="text-[10px] bg-secondary text-secondary-foreground px-1.5 py-0.5 rounded">{n.marketplace}</span>}
                        </>
                      ) : <span className="text-muted-foreground italic">N/A</span>}
                    </td>
                    <td className="px-6 py-4 min-w-[150px]">
                      {n.notification_delivery_logs && n.notification_delivery_logs.length > 0 ? (
                        <div className="flex flex-col gap-1">
                          {n.notification_delivery_logs.map((log: any, i: number) => (
                            <div key={i} className="flex items-center gap-1.5 text-[10px] font-medium border rounded px-1.5 py-0.5 w-max">
                              <span className="opacity-70">{log.channel}:</span>
                              <span className={`${
                                log.status === 'Delivered' ? 'text-green-500' :
                                log.status === 'Failed' ? 'text-destructive' :
                                log.status === 'Pending' || log.status === 'Queued' ? 'text-blue-500' :
                                log.status === 'Retrying' ? 'text-orange-500' : 'text-muted-foreground'
                              }`}>
                                {log.status}
                              </span>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <span className="text-xs text-muted-foreground italic">No logs</span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-center whitespace-nowrap">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium border
                        ${n.read_status === 'UNREAD' ? 'bg-primary/10 text-primary border-primary/20' : 
                          n.read_status === 'ARCHIVED' ? 'bg-muted text-muted-foreground border-transparent' : 
                          'bg-transparent text-muted-foreground border-border'}`}>
                        {n.read_status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right whitespace-nowrap flex justify-end gap-2">
                      {n.read_status === 'UNREAD' && (
                        <button onClick={() => handleMarkRead(n.id)} className="p-1.5 text-muted-foreground hover:text-primary hover:bg-primary/10 rounded transition-colors" title="Mark as Read">
                          <CheckCircle2 className="w-4 h-4" />
                        </button>
                      )}
                      <button onClick={() => handleDelete(n.id)} className="p-1.5 text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded transition-colors" title="Delete">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="p-4 border-t bg-muted/20 flex items-center justify-between">
          <p className="text-sm text-muted-foreground">Showing {notifications.length} results</p>
          <div className="flex gap-2">
            <button 
              disabled={page === 0} 
              onClick={() => setPage(p => Math.max(0, p - 1))}
              className="px-3 py-1.5 border rounded bg-background text-sm font-medium hover:bg-muted disabled:opacity-50"
            >
              Previous
            </button>
            <button 
              disabled={notifications.length < limit}
              onClick={() => setPage(p => p + 1)}
              className="px-3 py-1.5 border rounded bg-background text-sm font-medium hover:bg-muted disabled:opacity-50"
            >
              Next
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
