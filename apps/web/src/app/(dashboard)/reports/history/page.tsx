"use client";

import useSWR from 'swr';
import Link from 'next/link';
import { FileText, Download, Loader2, CalendarClock, Trash2, Eye } from 'lucide-react';

const fetcher = (url: string) => fetch(url).then(res => res.json());

export default function ReportsHistoryPage() {
  const { data, error, mutate } = useSWR('/api/reports', fetcher);

  const reports = data?.reports || [];
  const isLoading = !data && !error;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
            <FileText className="w-6 h-6 text-primary" />
            AI Executive Reports
          </h1>
          <p className="text-muted-foreground mt-1 text-sm">View, download, and manage your AI-generated market intelligence reports.</p>
        </div>
        <Link href="/reports/schedule" className="bg-primary text-primary-foreground px-4 py-2 rounded-md font-medium text-sm hover:bg-primary/90 flex items-center gap-2 transition-colors">
          <CalendarClock className="w-4 h-4" />
          Manage Schedules
        </Link>
      </div>

      <div className="bg-card border rounded-lg overflow-hidden shadow-sm">
        {isLoading ? (
          <div className="p-12 flex justify-center text-muted-foreground">
            <Loader2 className="w-8 h-8 animate-spin" />
          </div>
        ) : reports.length === 0 ? (
          <div className="p-16 text-center flex flex-col items-center">
            <div className="w-16 h-16 bg-muted/30 rounded-full flex items-center justify-center mb-4">
              <FileText className="w-8 h-8 text-muted-foreground opacity-50" />
            </div>
            <h3 className="text-lg font-semibold">No reports generated yet</h3>
            <p className="text-muted-foreground mt-2 text-sm max-w-sm">Reports will automatically appear here based on your scheduled delivery settings.</p>
            <Link href="/reports/schedule" className="mt-6 text-primary font-medium hover:underline">Setup a Report Schedule</Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-muted/40 text-muted-foreground text-xs uppercase">
                <tr>
                  <th className="px-6 py-4 font-semibold">Report Date</th>
                  <th className="px-6 py-4 font-semibold">Type</th>
                  <th className="px-6 py-4 font-semibold">Status</th>
                  <th className="px-6 py-4 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y border-t">
                {reports.map((report: any) => (
                  <tr key={report.id} className="hover:bg-muted/20 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="font-medium text-foreground">
                        {new Date(report.created_at).toLocaleDateString(undefined, { dateStyle: 'medium' })}
                      </div>
                      <div className="text-xs text-muted-foreground mt-0.5">
                        {new Date(report.created_at).toLocaleTimeString(undefined, { timeStyle: 'short' })}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium border
                        ${report.type === 'DAILY' ? 'bg-blue-500/10 text-blue-600 border-blue-500/20' : 
                          report.type === 'WEEKLY' ? 'bg-purple-500/10 text-purple-600 border-purple-500/20' : 
                          'bg-orange-500/10 text-orange-600 border-orange-500/20'}`}>
                        {report.type}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium border
                        ${report.status === 'READY' ? 'bg-green-500/10 text-green-600 border-green-500/20' : 
                          report.status === 'GENERATING' ? 'bg-yellow-500/10 text-yellow-600 border-yellow-500/20' : 
                          'bg-red-500/10 text-red-600 border-red-500/20'}`}>
                        {report.status}
                        {report.status === 'GENERATING' && <Loader2 className="w-3 h-3 ml-1.5 animate-spin" />}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex justify-end items-center gap-2">
                        {report.status === 'READY' && (
                          <>
                            <Link href={`/reports/${report.id}`} className="p-1.5 text-muted-foreground hover:text-foreground hover:bg-muted rounded transition-colors tooltip-trigger" title="View Web Report">
                              <Eye className="w-4 h-4" />
                            </Link>
                            {report.pdf_url ? (
                              <a href={report.pdf_url} target="_blank" rel="noreferrer" className="p-1.5 text-muted-foreground hover:text-primary hover:bg-muted rounded transition-colors tooltip-trigger" title="Download PDF">
                                <Download className="w-4 h-4" />
                              </a>
                            ) : (
                              <button className="p-1.5 text-muted-foreground/30 cursor-not-allowed tooltip-trigger" title="PDF Pending">
                                <Download className="w-4 h-4" />
                              </button>
                            )}
                          </>
                        )}
                        <button className="p-1.5 text-muted-foreground hover:text-destructive hover:bg-red-500/10 rounded transition-colors tooltip-trigger" title="Delete">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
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
