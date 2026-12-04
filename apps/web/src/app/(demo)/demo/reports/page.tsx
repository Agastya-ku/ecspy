"use client";

import { FileText, Download, CheckCircle2 } from "lucide-react";
import { useState } from "react";

export default function DemoReportsPage() {
  const [downloadingPdf, setDownloadingPdf] = useState(false);
  const [downloadingCsv, setDownloadingCsv] = useState(false);

  const handleExport = (type: 'pdf' | 'csv') => {
    if (type === 'pdf') {
      setDownloadingPdf(true);
      setTimeout(() => setDownloadingPdf(false), 1500);
    } else {
      setDownloadingCsv(true);
      setTimeout(() => setDownloadingCsv(false), 1500);
    }
    
    // Dispatch a success toast
    window.dispatchEvent(new CustomEvent('demo-toast', { 
      detail: { title: 'Export Successful', description: `Your ${type.toUpperCase()} report has been generated.` }
    }));
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">AI Reports</h1>
        <p className="text-muted-foreground mt-2">Generate and export retail intelligence reports.</p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <div className="rounded-xl border bg-card p-6 shadow-sm flex flex-col items-center text-center space-y-4">
          <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center text-primary">
            <FileText className="w-8 h-8" />
          </div>
          <div>
            <h3 className="font-bold text-lg">Executive Summary (PDF)</h3>
            <p className="text-sm text-muted-foreground mt-1">A high-level overview of pricing trends, alerts, and market positioning.</p>
          </div>
          <button 
            onClick={() => handleExport('pdf')}
            disabled={downloadingPdf}
            className="mt-4 flex items-center gap-2 bg-primary text-primary-foreground font-semibold px-6 py-2.5 rounded-lg hover:bg-primary/90 transition-colors disabled:opacity-50"
          >
            {downloadingPdf ? <CheckCircle2 className="w-4 h-4 animate-pulse" /> : <Download className="w-4 h-4" />}
            {downloadingPdf ? 'Exporting...' : 'Export PDF'}
          </button>
        </div>

        <div className="rounded-xl border bg-card p-6 shadow-sm flex flex-col items-center text-center space-y-4">
          <div className="w-16 h-16 rounded-full bg-green-500/10 flex items-center justify-center text-green-600">
            <FileText className="w-8 h-8" />
          </div>
          <div>
            <h3 className="font-bold text-lg">Raw Data Export (CSV)</h3>
            <p className="text-sm text-muted-foreground mt-1">Detailed pricing data for all products and competitors for Excel/Sheets.</p>
          </div>
          <button 
            onClick={() => handleExport('csv')}
            disabled={downloadingCsv}
            className="mt-4 flex items-center gap-2 bg-green-600 text-white font-semibold px-6 py-2.5 rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50"
          >
            {downloadingCsv ? <CheckCircle2 className="w-4 h-4 animate-pulse" /> : <Download className="w-4 h-4" />}
            {downloadingCsv ? 'Exporting...' : 'Export CSV'}
          </button>
        </div>
      </div>
    </div>
  );
}
