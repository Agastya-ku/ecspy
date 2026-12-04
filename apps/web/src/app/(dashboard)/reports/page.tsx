"use client";

import { 
  FileDown, 
  Printer, 
  Calendar, 
  Lock, 
  Brain, 
  Clock, 
  CheckCircle2, 
  BarChart3, 
  Download, 
  FileText, 
  Activity, 
  TrendingUp, 
  Box, 
  Sparkles, 
  ChevronRight,
  Plus
} from "lucide-react";
import Link from "next/link";

export default function ReportsPage() {
  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-12 pb-24 max-w-[1400px]">
      
      {/* PRINT-ONLY SECTION */}
      <div className="hidden print:block mb-8 border-b pb-6">
        <div className="flex items-center gap-4 mb-6 border-b pb-4">
          <div className="w-12 h-12 bg-primary text-primary-foreground rounded-lg flex items-center justify-center font-bold text-2xl">
            EC
          </div>
          <div>
            <h1 className="text-2xl font-bold">ECSpy Market Intelligence</h1>
            <p className="text-muted-foreground">Competitor Monitoring Report</p>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-8 mb-6">
          <div>
            <p className="font-semibold text-muted-foreground mb-1">Generated On</p>
            <p className="font-bold">Today</p>
          </div>
          <div>
            <p className="font-semibold text-muted-foreground mb-1">Products Tracked</p>
            <p className="font-bold">42 Active SKUs</p>
          </div>
        </div>
        <h3 className="font-bold mb-3 text-lg border-b pb-2">Competitor Summary</h3>
        <p className="mb-4">Currently tracking Amazon, Flipkart, Myntra, and Ajio across all major product categories.</p>
        
        <h3 className="font-bold mb-3 text-lg border-b pb-2">Price Changes (Last 24h)</h3>
        <ul className="list-disc pl-6 space-y-2 mb-4">
          <li>Amazon decreased Premium Shirt by ₹50</li>
          <li>Myntra increased Casual Shoes by ₹120</li>
          <li>Flipkart remained unchanged</li>
        </ul>
        
        <h3 className="font-bold mb-3 text-lg border-b pb-2">Stock Status</h3>
        <ul className="list-disc pl-6 space-y-2">
          <li>3 items out of stock on competitor sites</li>
          <li>All internal inventory healthy</li>
        </ul>
      </div>

      {/* HEADER & ACTION BAR */}
      <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 print:hidden">
        <div>
          <div className="flex items-center gap-3 mb-3">
            <h1 className="text-3xl font-bold tracking-tight">AI Executive Reports</h1>
            <div className="flex gap-2">
              <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider border border-green-200 flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3" /> Available Now
              </span>
              <span className="bg-primary/10 text-primary px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider border border-primary/20 flex items-center gap-1.5">
                <Lock className="w-3 h-3" /> AI Reports Coming Soon
              </span>
            </div>
          </div>
          <p className="text-muted-foreground text-lg max-w-2xl">
            Generate, download and schedule professional competitor monitoring reports.
          </p>
        </div>
        
        <div className="flex flex-wrap items-center gap-3">
          <Link href="/reports/schedule" className="inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors border border-input bg-background hover:bg-accent hover:text-accent-foreground h-10 px-4 py-2">
            <Calendar className="w-4 h-4 mr-2" /> Manage Schedules
          </Link>
          <button 
            onClick={handlePrint}
            className="inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors border border-input bg-background hover:bg-accent hover:text-accent-foreground h-10 px-4 py-2"
          >
            <Printer className="w-4 h-4 mr-2" /> Export PDF
          </button>
          <a 
            href="/api/insights/reports" 
            className="inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors border border-input bg-primary text-primary-foreground hover:bg-primary/90 h-10 px-4 py-2"
          >
            <FileDown className="w-4 h-4 mr-2" /> Export CSV
          </a>
        </div>
      </div>

      {/* QUICK REPORTS */}
      <section className="print:hidden">
        <h2 className="text-xl font-bold mb-4">Quick Reports</h2>
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
          
          <div className="bg-card border rounded-xl p-5 shadow-sm flex flex-col h-full">
            <div className="w-10 h-10 rounded-lg bg-blue-500/10 flex items-center justify-center mb-4">
              <BarChart3 className="w-5 h-5 text-blue-600" />
            </div>
            <h3 className="font-bold mb-1">Competitor Summary</h3>
            <p className="text-sm text-muted-foreground mb-6 flex-grow">Export all monitored competitors.</p>
            <button onClick={handlePrint} className="w-full bg-secondary text-secondary-foreground py-2 rounded-md text-sm font-medium hover:bg-secondary/80 flex items-center justify-center gap-2">
              <Printer className="w-4 h-4" /> Generate PDF
            </button>
          </div>

          <div className="bg-card border rounded-xl p-5 shadow-sm flex flex-col h-full">
            <div className="w-10 h-10 rounded-lg bg-green-500/10 flex items-center justify-center mb-4">
              <TrendingUp className="w-5 h-5 text-green-600" />
            </div>
            <h3 className="font-bold mb-1">Price Change Report</h3>
            <p className="text-sm text-muted-foreground mb-6 flex-grow">List all price increases and decreases.</p>
            <a href="/api/insights/reports" className="w-full bg-secondary text-secondary-foreground py-2 rounded-md text-sm font-medium hover:bg-secondary/80 flex items-center justify-center gap-2">
              <FileDown className="w-4 h-4" /> Download CSV
            </a>
          </div>

          <div className="bg-card border rounded-xl p-5 shadow-sm flex flex-col h-full">
            <div className="w-10 h-10 rounded-lg bg-orange-500/10 flex items-center justify-center mb-4">
              <Box className="w-5 h-5 text-orange-600" />
            </div>
            <h3 className="font-bold mb-1">Stock Availability Report</h3>
            <p className="text-sm text-muted-foreground mb-6 flex-grow">View all stock status changes.</p>
            <button onClick={handlePrint} className="w-full bg-secondary text-secondary-foreground py-2 rounded-md text-sm font-medium hover:bg-secondary/80 flex items-center justify-center gap-2">
              <FileText className="w-4 h-4" /> Generate Report
            </button>
          </div>

          <div className="bg-card border rounded-xl p-5 shadow-sm flex flex-col h-full">
            <div className="w-10 h-10 rounded-lg bg-purple-500/10 flex items-center justify-center mb-4">
              <Activity className="w-5 h-5 text-purple-600" />
            </div>
            <h3 className="font-bold mb-1">Monitoring Activity</h3>
            <p className="text-sm text-muted-foreground mb-6 flex-grow">Scan history, uptime and monitoring logs.</p>
            <a href="/api/insights/reports" className="w-full bg-secondary text-secondary-foreground py-2 rounded-md text-sm font-medium hover:bg-secondary/80 flex items-center justify-center gap-2">
              <Download className="w-4 h-4" /> Export
            </a>
          </div>

        </div>
      </section>

      {/* RECENT REPORTS & SCHEDULED REPORTS */}
      <section className="grid lg:grid-cols-3 gap-6 print:hidden">
        
        {/* Recent Reports */}
        <div className="lg:col-span-2 bg-card border rounded-xl shadow-sm overflow-hidden flex flex-col">
          <div className="p-6 border-b flex justify-between items-center">
            <h2 className="text-xl font-bold">Recent Reports</h2>
          </div>
          <div className="flex-grow p-6 flex flex-col justify-center items-center text-center">
            <div className="w-full overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="text-xs text-muted-foreground uppercase bg-muted/50 border-b">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Report Name</th>
                    <th className="px-4 py-3 font-semibold">Created</th>
                    <th className="px-4 py-3 font-semibold">Type</th>
                    <th className="px-4 py-3 font-semibold">Status</th>
                    <th className="px-4 py-3 font-semibold text-right">Download</th>
                  </tr>
                </thead>
                <tbody>
                  {/* Empty State */}
                  <tr>
                    <td colSpan={5} className="px-4 py-12 text-center text-muted-foreground">
                      <div className="flex flex-col items-center justify-center">
                        <FileText className="w-8 h-8 mb-3 opacity-20" />
                        No reports generated yet.
                      </div>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Scheduled Reports */}
        <div className="bg-card border rounded-xl shadow-sm overflow-hidden flex flex-col">
          <div className="p-6 border-b flex justify-between items-center">
            <h2 className="text-xl font-bold">Scheduled Reports</h2>
          </div>
          <div className="p-6 flex-grow flex flex-col items-center justify-center text-center space-y-4">
            <Calendar className="w-10 h-10 text-muted-foreground/30" />
            <p className="text-muted-foreground font-medium">No scheduled reports.</p>
            <Link href="/reports/schedule" className="bg-secondary text-secondary-foreground px-4 py-2 rounded-md text-sm font-medium hover:bg-secondary/80 transition-colors flex items-center gap-2">
              <Plus className="w-4 h-4" /> Create Schedule
            </Link>
          </div>
        </div>

      </section>

      {/* REPORT TEMPLATES */}
      <section className="print:hidden">
        <h2 className="text-xl font-bold mb-4">Report Templates</h2>
        <div className="grid md:grid-cols-3 lg:grid-cols-5 gap-4">
          {[
            'Daily Monitoring Report',
            'Weekly Competitor Report',
            'Monthly Executive Summary',
            'Inventory Report',
            'Price Movement Report'
          ].map((template, i) => (
            <div key={i} className="bg-card border rounded-xl p-4 shadow-sm flex flex-col">
              <div className="w-8 h-8 rounded-lg bg-muted flex items-center justify-center mb-3">
                <FileText className="w-4 h-4 text-foreground" />
              </div>
              <h4 className="font-semibold text-sm mb-4 flex-grow">{template}</h4>
              <button onClick={handlePrint} className="w-full text-primary hover:bg-primary/5 py-1.5 rounded text-xs font-bold transition-colors">
                Generate
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* UPCOMING AI REPORTS (PREMIUM SECTION) */}
      <section className="bg-foreground text-background border rounded-3xl p-10 shadow-lg relative overflow-hidden print:hidden">
        {/* Abstract glow */}
        <div className="absolute top-0 right-0 -mt-20 -mr-20 w-64 h-64 bg-primary/20 rounded-full blur-3xl pointer-events-none"></div>
        
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-8">
            <Sparkles className="w-6 h-6 text-primary" />
            <h2 className="text-2xl font-black">Coming Soon</h2>
            <span className="bg-primary/20 text-primary px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ml-2">
              AI Powered
            </span>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              { name: 'AI Market Summary', desc: 'Daily automated briefs analyzing competitor strategies.' },
              { name: 'Demand Forecast', desc: 'Predictive modeling for upcoming consumer demand.' },
              { name: 'Competitor Intelligence', desc: 'Deep dive into specific competitor catalog changes.' },
              { name: 'AI Pricing Report', desc: 'Comprehensive review of AI pricing decisions.' },
              { name: 'Sales Prediction', desc: 'Revenue forecasting based on market conditions.' },
              { name: 'Trend Analysis', desc: 'Macro-level tracking of industry price shifts.' }
            ].map((report, i) => (
              <div key={i} className="bg-background/10 border border-background/20 rounded-2xl p-6 relative overflow-hidden group">
                <div className="absolute inset-0 bg-background/5 backdrop-blur-[2px] z-10 flex flex-col items-center justify-center pointer-events-none">
                  <Lock className="w-6 h-6 text-background/80 mb-2" />
                  <span className="text-xs font-bold uppercase tracking-wider bg-background/20 px-2 py-1 rounded">Coming Soon</span>
                </div>
                
                <div className="opacity-40 relative z-0">
                  <div className="w-10 h-10 rounded-lg bg-primary/20 flex items-center justify-center mb-4">
                    <Brain className="w-5 h-5 text-primary" />
                  </div>
                  <h3 className="font-bold text-lg mb-2">{report.name}</h3>
                  <p className="text-sm text-background/70">{report.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* BOTTOM CTA */}
      <section className="text-center py-16 px-6 bg-gradient-to-br from-muted/50 to-transparent border rounded-3xl print:hidden">
        <h2 className="text-3xl font-black mb-4">Professional Retail Reports</h2>
        <p className="text-lg text-muted-foreground max-w-2xl mx-auto mb-8">
          Generate executive-ready reports to monitor competitors, pricing, and stock changes.
        </p>
      </section>

    </div>
  );
}
