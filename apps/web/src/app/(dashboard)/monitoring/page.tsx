"use client";

import { useEffect, useState } from "react";
import { Activity, Clock, CheckCircle, AlertTriangle, ListFilter } from "lucide-react";

interface MonitoringStats {
  totalProducts: number;
  totalScansToday: number;
  successfulScans: number;
  failedScans: number;
  averageScanDurationMs: number;
  estimatedQueueSize: number;
  jobsRunning: number;
  jobsFailed: number;
}

export default function MonitoringPage() {
  const [stats, setStats] = useState<MonitoringStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/monitoring/stats')
      .then(res => res.json())
      .then(data => {
        setStats(data);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">AI Monitoring Engine</h1>
          <p className="text-muted-foreground mt-2">Real-time adaptive scheduling and execution statistics.</p>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {/* Scans Today */}
        <div className="rounded-xl border bg-card text-card-foreground shadow-sm p-6">
          <div className="flex items-center gap-4">
            <div className="p-2 bg-primary/10 rounded-lg">
              <Activity className="w-6 h-6 text-primary" />
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">Scans Today</p>
              {loading ? <div className="h-8 w-16 bg-muted animate-pulse mt-1 rounded" /> : (
                <h3 className="text-2xl font-bold">{stats?.totalScansToday || 0}</h3>
              )}
            </div>
          </div>
        </div>

        {/* Success Rate */}
        <div className="rounded-xl border bg-card text-card-foreground shadow-sm p-6">
          <div className="flex items-center gap-4">
            <div className="p-2 bg-green-500/10 rounded-lg">
              <CheckCircle className="w-6 h-6 text-green-500" />
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">Successful</p>
              {loading ? <div className="h-8 w-16 bg-muted animate-pulse mt-1 rounded" /> : (
                <h3 className="text-2xl font-bold text-green-500">{stats?.successfulScans || 0}</h3>
              )}
            </div>
          </div>
        </div>

        {/* Failed Scans */}
        <div className="rounded-xl border bg-card text-card-foreground shadow-sm p-6">
          <div className="flex items-center gap-4">
            <div className="p-2 bg-destructive/10 rounded-lg">
              <AlertTriangle className="w-6 h-6 text-destructive" />
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">Failed Scans</p>
              {loading ? <div className="h-8 w-16 bg-muted animate-pulse mt-1 rounded" /> : (
                <h3 className="text-2xl font-bold text-destructive">{stats?.failedScans || 0}</h3>
              )}
            </div>
          </div>
        </div>

        {/* Queue Size */}
        <div className="rounded-xl border bg-card text-card-foreground shadow-sm p-6">
          <div className="flex items-center gap-4">
            <div className="p-2 bg-orange-500/10 rounded-lg">
              <ListFilter className="w-6 h-6 text-orange-500" />
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">Pending Queue</p>
              {loading ? <div className="h-8 w-16 bg-muted animate-pulse mt-1 rounded" /> : (
                <h3 className="text-2xl font-bold text-orange-500">{stats?.estimatedQueueSize || 0}</h3>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
         {/* Timing Stats */}
         <div className="rounded-xl border bg-card text-card-foreground shadow-sm p-6">
            <h3 className="text-lg font-semibold flex items-center gap-2 mb-4">
               <Clock className="w-5 h-5 text-primary" />
               Performance Metrics
            </h3>
            <div className="space-y-4">
               <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Average Scan Duration</span>
                  <span className="font-medium">{loading ? '-' : `${(stats?.averageScanDurationMs || 0) / 1000}s`}</span>
               </div>
               <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Products Monitored</span>
                  <span className="font-medium">{loading ? '-' : stats?.totalProducts}</span>
               </div>
               <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Jobs Running Right Now</span>
                  <span className="font-medium text-blue-500">{loading ? '-' : stats?.jobsRunning || 0}</span>
               </div>
               <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Historical Jobs Failed</span>
                  <span className="font-medium text-destructive">{loading ? '-' : stats?.jobsFailed || 0}</span>
               </div>
            </div>
         </div>
         
         <div className="rounded-xl border bg-card text-card-foreground shadow-sm p-6 flex flex-col items-center justify-center text-center">
            <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mb-3">
               <Activity className="w-6 h-6 text-primary" />
            </div>
            <h3 className="text-lg font-semibold">Adaptive Learning Active</h3>
            <p className="text-sm text-muted-foreground mt-2 max-w-xs">
               The engine is currently prioritizing products based on dynamic activity scores and automated event-driven reactions.
            </p>
         </div>
      </div>

    </div>
  );
}
