"use client";

import { LineChart, Sparkles } from "lucide-react";

export default function DemoInsightsPage() {
  return (
    <div className="space-y-6 animate-in fade-in duration-500 h-full flex flex-col">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Insights & Analytics</h1>
        <p className="text-muted-foreground mt-2">Deep dive into market trends and historical performance.</p>
      </div>

      <div className="flex-1 rounded-xl border bg-card p-12 shadow-sm flex flex-col items-center justify-center text-center space-y-6 min-h-[500px]">
        <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center text-primary relative">
          <LineChart className="w-10 h-10" />
          <Sparkles className="w-6 h-6 absolute -top-1 -right-1 text-purple-500 animate-pulse" />
        </div>
        <div className="max-w-md">
          <h2 className="text-2xl font-bold">Advanced Analytics (Coming Soon)</h2>
          <p className="text-muted-foreground mt-4 leading-relaxed">
            Uncover deep market insights, predict competitor strategies using AI, and analyze your product performance across all platforms over time.
          </p>
        </div>
        <div className="grid grid-cols-2 gap-4 mt-8 w-full max-w-lg opacity-60 pointer-events-none">
          <div className="border rounded-lg p-4 bg-muted/20 text-left">
            <div className="h-2 w-3/4 bg-muted-foreground/30 rounded mb-2"></div>
            <div className="h-16 w-full bg-primary/20 rounded mt-2"></div>
          </div>
          <div className="border rounded-lg p-4 bg-muted/20 text-left">
             <div className="h-2 w-1/2 bg-muted-foreground/30 rounded mb-2"></div>
             <div className="h-16 w-full bg-primary/20 rounded mt-2"></div>
          </div>
        </div>
      </div>
    </div>
  );
}
