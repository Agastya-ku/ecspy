"use client";

import { X, ExternalLink, CalendarClock, TrendingDown, TrendingUp, AlertTriangle } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

export function NotificationDrawer({ notification, onClose }: { notification: any, onClose: () => void }) {
  if (!notification) return null;

  const meta = notification.metadata || {};
  const isDrop = notification.type === 'PRICE_DROP';
  const isOOS = notification.type === 'OUT_OF_STOCK';
  const isCritical = notification.severity === 'Critical';

  return (
    <>
      <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 transition-all" onClick={onClose} />
      <div className="fixed inset-y-0 right-0 w-full max-w-md bg-background border-l shadow-2xl z-50 flex flex-col transform transition-transform duration-300">
        <div className="flex items-center justify-between px-6 py-4 border-b">
          <h2 className="text-lg font-semibold tracking-tight">Notification Details</h2>
          <button onClick={onClose} className="p-2 rounded-md hover:bg-muted text-muted-foreground transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-8">
          
          {/* Header Info */}
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold
                ${isCritical ? 'bg-destructive/10 text-destructive' : 'bg-primary/10 text-primary'}`}>
                {notification.severity}
              </span>
              <span className="text-xs text-muted-foreground font-medium flex items-center gap-1">
                <CalendarClock className="w-3.5 h-3.5" />
                {formatDistanceToNow(new Date(notification.created_at), { addSuffix: true })}
              </span>
            </div>
            <h1 className="text-xl font-bold leading-tight">{notification.title}</h1>
            <p className="text-muted-foreground mt-2 text-sm">{notification.description}</p>
          </div>

          {/* Product & Competitor Card */}
          <div className="p-4 border rounded-xl bg-muted/10 space-y-4">
            <div className="flex items-start gap-4">
              <div className="w-16 h-16 rounded-md bg-muted flex items-center justify-center shrink-0 border">
                {/* Mock image placeholder until real images are mapped */}
                <span className="text-xs font-medium text-muted-foreground">IMG</span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-sm leading-tight line-clamp-2">{meta.productName || 'Unknown Product'}</p>
                <div className="flex items-center gap-2 mt-1.5">
                  <span className="inline-flex items-center rounded-md bg-secondary px-2 py-0.5 text-xs font-medium text-secondary-foreground">
                    {notification.marketplace || 'Marketplace'}
                  </span>
                  <a href="#" className="text-xs text-primary hover:underline flex items-center gap-1">
                    View <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </div>
            </div>

            {meta.oldPrice && meta.newPrice && (
              <div className="grid grid-cols-2 gap-4 pt-4 border-t">
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Previous Price</p>
                  <p className="text-lg font-semibold line-through opacity-70">₹{meta.oldPrice}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Current Price</p>
                  <div className="flex items-center gap-2">
                    <p className={`text-lg font-bold ${isDrop ? 'text-green-600' : 'text-destructive'}`}>
                      ₹{meta.newPrice}
                    </p>
                    {isDrop ? <TrendingDown className="w-4 h-4 text-green-600" /> : <TrendingUp className="w-4 h-4 text-destructive" />}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* AI Insights */}
          {(notification.ai_summary || meta.recommendation) && (
            <div className="space-y-4">
              <h3 className="text-sm font-semibold flex items-center gap-2 uppercase tracking-wide text-muted-foreground">
                🤖 AI Analysis
              </h3>
              
              {notification.ai_summary && (
                <div className="p-4 bg-primary/5 border border-primary/20 rounded-xl">
                  <p className="text-sm leading-relaxed text-foreground/90">{notification.ai_summary}</p>
                </div>
              )}

              {meta.recommendation && (
                <div className="p-4 bg-orange-500/5 border border-orange-500/20 rounded-xl flex gap-3">
                  <AlertTriangle className="w-5 h-5 text-orange-500 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-medium text-orange-700 dark:text-orange-400 mb-1">Recommended Action</p>
                    <p className="text-sm text-foreground/80">{meta.recommendation}</p>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Timeline Placeholder */}
          <div className="space-y-4">
            <h3 className="text-sm font-semibold flex items-center gap-2 uppercase tracking-wide text-muted-foreground">
              📍 Timeline
            </h3>
            <div className="relative border-l-2 ml-3 space-y-6 pb-4 border-muted">
              <div className="relative pl-6">
                <span className="absolute -left-[9px] top-1 w-4 h-4 rounded-full bg-primary ring-4 ring-background" />
                <p className="text-sm font-medium">Alert Triggered</p>
                <p className="text-xs text-muted-foreground">{new Date(notification.created_at).toLocaleString()}</p>
              </div>
              <div className="relative pl-6">
                <span className="absolute -left-[9px] top-1 w-4 h-4 rounded-full bg-muted border-2 border-background ring-4 ring-background" />
                <p className="text-sm font-medium">Price Drop Detected</p>
                <p className="text-xs text-muted-foreground">A few seconds prior by ECSpy Crawler</p>
              </div>
            </div>
          </div>

        </div>

        <div className="p-4 border-t bg-muted/20">
          <button onClick={onClose} className="w-full py-2.5 bg-primary text-primary-foreground rounded-lg font-medium text-sm hover:bg-primary/90 transition-colors">
            Acknowledge & Close
          </button>
        </div>
      </div>
    </>
  );
}
