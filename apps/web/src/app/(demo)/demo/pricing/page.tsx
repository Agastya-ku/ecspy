"use client";

import { Tags, Sparkles } from "lucide-react";

export default function DemoPricingPage() {
  return (
    <div className="space-y-6 animate-in fade-in duration-500 h-full flex flex-col">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Dynamic Pricing</h1>
        <p className="text-muted-foreground mt-2">Automated price recommendations and repricing rules.</p>
      </div>

      <div className="flex-1 rounded-xl border bg-card p-12 shadow-sm flex flex-col items-center justify-center text-center space-y-6 min-h-[500px]">
        <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center text-primary relative">
          <Tags className="w-10 h-10" />
          <Sparkles className="w-6 h-6 absolute -top-1 -right-1 text-yellow-500 animate-pulse" />
        </div>
        <div className="max-w-md">
          <h2 className="text-2xl font-bold">Automated Repricing (Coming Soon)</h2>
          <p className="text-muted-foreground mt-4 leading-relaxed">
            Set custom rules to automatically adjust your prices based on competitor movements. Protect your margins while winning the Buy Box.
          </p>
        </div>
        <div className="grid grid-cols-2 gap-4 mt-8 w-full max-w-lg opacity-60 pointer-events-none">
          <div className="border rounded-lg p-4 bg-muted/20 text-left">
            <div className="font-semibold text-sm">Rule: Always Beat Lowest</div>
            <div className="text-xs text-muted-foreground mt-1">Price 1% below lowest competitor</div>
          </div>
          <div className="border rounded-lg p-4 bg-muted/20 text-left">
            <div className="font-semibold text-sm">Rule: Match Average</div>
            <div className="text-xs text-muted-foreground mt-1">Match the average market price</div>
          </div>
        </div>
      </div>
    </div>
  );
}
