import { notFound } from 'next/navigation';
import { createClient } from '@supabase/supabase-js';

// We use service role here so Playwright can access the unguessable UUID report without auth cookies
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';
const supabase = createClient(supabaseUrl, supabaseKey);

type PageProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ print?: string }>;
};

export default async function ReportViewPage(props: PageProps) {
  const params = await props.params;
  const searchParams = await props.searchParams;

  const { data: report } = await supabase
    .from('reports')
    .select('*')
    .eq('id', params.id)
    .single();

  if (!report) return notFound();

  const isPrint = searchParams.print === 'true';
  const data = report.data;
  const stats = data?.stats;
  const ai = data?.aiData;

  if (!ai) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-muted-foreground">Report is generating or incomplete...</p>
      </div>
    );
  }

  return (
    <div className={`min-h-screen bg-white text-black font-sans ${isPrint ? 'p-10' : 'p-6 lg:p-12 max-w-5xl mx-auto'}`}>
      
      {/* Print / Download Button for Web View */}
      {!isPrint && (
        <div className="mb-8 flex justify-between items-center bg-muted/20 p-4 rounded-lg border">
          <p className="text-sm text-muted-foreground">You are viewing the web version of this report.</p>
          <a href={report.pdf_url || '#'} className={`px-4 py-2 bg-primary text-primary-foreground text-sm font-medium rounded-md ${!report.pdf_url && 'opacity-50 cursor-not-allowed'}`}>
            {report.pdf_url ? 'Download PDF' : 'PDF Generating...'}
          </a>
        </div>
      )}

      {/* Header */}
      <header className="border-b-2 border-primary pb-6 mb-8 flex justify-between items-end">
        <div>
          <h1 className="text-4xl font-extrabold tracking-tight text-primary">ECSpy</h1>
          <p className="text-sm text-muted-foreground mt-1 font-semibold tracking-widest uppercase">Retail Intelligence Report</p>
        </div>
        <div className="text-right">
          <p className="text-sm font-bold text-gray-500 uppercase">{report.type} REPORT</p>
          <p className="text-sm text-gray-400 mt-1">{new Date(report.created_at).toLocaleDateString(undefined, { dateStyle: 'full' })}</p>
        </div>
      </header>

      {/* Executive Summary */}
      <section className="mb-12">
        <h2 className="text-2xl font-bold border-b pb-2 mb-6">AI Executive Summary</h2>
        <div className="bg-gray-50 p-6 rounded-lg border border-gray-200">
          <div className="mb-6">
            <h3 className="text-sm font-bold uppercase text-primary mb-2 tracking-wider">What Happened</h3>
            <p className="text-gray-700 leading-relaxed">{ai.executiveSummary.whatHappened}</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div>
              <h3 className="text-sm font-bold uppercase text-primary mb-2 tracking-wider">Why It Happened</h3>
              <p className="text-gray-700 leading-relaxed">{ai.executiveSummary.why}</p>
            </div>
            <div>
              <h3 className="text-sm font-bold uppercase text-primary mb-2 tracking-wider">Business Impact</h3>
              <p className="text-gray-700 leading-relaxed">{ai.executiveSummary.businessImpact}</p>
            </div>
          </div>
        </div>
      </section>

      {/* Key Metrics Dashboard */}
      <section className="mb-12">
        <h2 className="text-2xl font-bold border-b pb-2 mb-6">Market Overview</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="p-5 border rounded-lg text-center bg-white shadow-sm">
            <p className="text-4xl font-black text-gray-800">{stats?.totalProducts || 0}</p>
            <p className="text-xs font-bold text-gray-500 uppercase mt-2">Products Monitored</p>
          </div>
          <div className="p-5 border rounded-lg text-center bg-white shadow-sm border-b-4 border-b-green-500">
            <p className="text-4xl font-black text-green-600">{stats?.priceDrops || 0}</p>
            <p className="text-xs font-bold text-gray-500 uppercase mt-2">Price Drops</p>
          </div>
          <div className="p-5 border rounded-lg text-center bg-white shadow-sm border-b-4 border-b-red-500">
            <p className="text-4xl font-black text-red-600">{stats?.priceIncreases || 0}</p>
            <p className="text-xs font-bold text-gray-500 uppercase mt-2">Price Increases</p>
          </div>
          <div className="p-5 border rounded-lg text-center bg-white shadow-sm border-b-4 border-b-orange-500">
            <p className="text-4xl font-black text-orange-600">{stats?.outOfStock || 0}</p>
            <p className="text-xs font-bold text-gray-500 uppercase mt-2">Out of Stock</p>
          </div>
        </div>
      </section>

      {/* Risk & Opportunity */}
      <section className="mb-12 grid grid-cols-1 md:grid-cols-2 gap-8">
        <div>
          <h2 className="text-2xl font-bold border-b pb-2 mb-6 text-red-600">Risk Analysis</h2>
          <div className="bg-red-50 p-6 rounded-lg border border-red-100">
            <p className="text-red-900 font-medium">{ai.riskAnalysis}</p>
          </div>
        </div>
        <div>
          <h2 className="text-2xl font-bold border-b pb-2 mb-6 text-green-600">Opportunity Score</h2>
          <div className="bg-green-50 p-6 rounded-lg border border-green-100 flex items-center gap-6">
            <div className="text-5xl font-black text-green-600">{ai.opportunityScore}<span className="text-2xl">/100</span></div>
            <p className="text-green-900 font-medium leading-relaxed">High potential for margin expansion and sales volume acquisition.</p>
          </div>
        </div>
      </section>

      {/* Recommended Actions */}
      <section className="mb-12 page-break-inside-avoid">
        <h2 className="text-2xl font-bold border-b pb-2 mb-6">Strategic Recommendations</h2>
        <div className="space-y-4">
          {ai.recommendations.map((rec: any, idx: number) => (
            <div key={idx} className="flex gap-4 p-5 border border-gray-200 rounded-lg bg-white shadow-sm">
              <div className="w-10 h-10 rounded-full bg-primary/10 text-primary font-bold flex items-center justify-center shrink-0">
                {idx + 1}
              </div>
              <div>
                <h4 className="font-bold text-lg text-gray-900">{rec.action}</h4>
                <p className="text-sm text-gray-600 mt-1">{rec.reason}</p>
                <div className="flex gap-4 mt-3 pt-3 border-t border-gray-100">
                  <span className="text-xs font-bold uppercase text-green-600">Impact: {rec.expectedImpact}</span>
                  <span className="text-xs font-bold uppercase text-blue-600">Confidence: {rec.confidence}%</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="mt-16 pt-6 border-t text-center text-xs text-gray-400 font-medium">
        <p>CONFIDENTIAL BUSINESS REPORT • GENERATED BY ECSpy AI INTELLIGENCE ENGINE</p>
        <p className="mt-1">{report.id}</p>
      </footer>
    </div>
  );
}
