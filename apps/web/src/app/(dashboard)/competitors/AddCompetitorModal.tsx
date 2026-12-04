'use client';

import { useState } from 'react';
import { Plus, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';
import { useRouter } from 'next/navigation';

const SUPPORTED_MARKETPLACES = ['amazon', 'flipkart', 'myntra', 'ajio', 'nykaa', 'meesho'];

function ErrorMessage({ error }: { error: any }) {
  if (!error) return null;
  if (typeof error === 'string') {
    if (error === 'CAPTCHA_DETECTED' || error.includes('CAPTCHA_DETECTED')) {
      return <span>Marketplace blocked automated requests.</span>;
    }
    return <span>{error}</span>;
  }

  if (typeof error === 'object') {
    if (error.reason === 'CAPTCHA_DETECTED' || error.message === 'CAPTCHA_DETECTED' || error.error === 'CAPTCHA_DETECTED') {
       return <span>Marketplace blocked automated requests.</span>;
    }

    if (error.message?.toLowerCase().includes('timeout') || error.reason?.toLowerCase().includes('timeout')) {
       return (
         <div className="space-y-1">
           <p className="font-semibold text-sm">Timeout Occurred</p>
           <p className="text-xs">{error.message || error.reason}</p>
         </div>
       );
    }

    if (error.step && error.message) {
       return (
         <div className="space-y-2 w-full">
           <p className="text-sm"><span className="font-semibold">Extraction Failed at step:</span> {error.step}</p>
           <p className="text-xs">{error.message}</p>
           {error.diagnostics && Array.isArray(error.diagnostics) && (
             <details className="mt-2 bg-red-50 p-2 rounded text-xs overflow-auto max-h-40 border border-red-200">
               <summary className="cursor-pointer font-semibold mb-1">View Diagnostics</summary>
               <pre className="whitespace-pre-wrap break-all mt-1 font-mono text-[10px]">
                 {error.diagnostics.join('\n')}
               </pre>
             </details>
           )}
         </div>
       );
    }

    if (error.error || error.reason || error.message) {
      return (
         <div className="space-y-2 w-full">
           <p className="text-sm"><span className="font-semibold">Error:</span> {error.error || error.reason || error.message}</p>
           {error.diagnostics && Array.isArray(error.diagnostics) && (
             <details className="mt-2 bg-red-50 p-2 rounded text-xs overflow-auto max-h-40 border border-red-200">
               <summary className="cursor-pointer font-semibold mb-1">View Diagnostics</summary>
               <pre className="whitespace-pre-wrap break-all mt-1 font-mono text-[10px]">
                 {error.diagnostics.join('\n')}
               </pre>
             </details>
           )}
         </div>
      );
    }

    return (
      <div className="w-full">
        <p className="font-semibold mb-1 text-sm">Unknown Error Payload:</p>
        <pre className="bg-red-50 p-2 rounded text-[10px] overflow-auto max-h-40 border border-red-200 w-full whitespace-pre-wrap break-all font-mono">
          {JSON.stringify(error, null, 2)}
        </pre>
      </div>
    );
  }

  return <span>{String(error)}</span>;
}

export default function AddCompetitorModal({ products }: { products: any[] }) {
  const [isOpen, setIsOpen] = useState(false);
  const [step, setStep] = useState<'input' | 'loading' | 'preview'>('input');
  const [loadingText, setLoadingText] = useState('Validating URL...');
  const [error, setError] = useState<any>(null);
  
  const [productId, setProductId] = useState('');
  const [competitorUrl, setCompetitorUrl] = useState('');
  const [trackedVariant, setTrackedVariant] = useState('');
  const [previewData, setPreviewData] = useState<any>(null);

  const router = useRouter();

  function resetState() {
    setStep('input');
    setError(null);
    setPreviewData(null);
    setCompetitorUrl('');
    setTrackedVariant('');
    setProductId('');
  }

  function handleClose() {
    setIsOpen(false);
    resetState();
  }

  async function handlePreview(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!productId || !competitorUrl) return;

    // Local Validation
    const domainMatch = SUPPORTED_MARKETPLACES.find(d => competitorUrl.toLowerCase().includes(d));
    if (!domainMatch) {
      setError('Marketplace unsupported. Only Amazon, Flipkart, Myntra, Ajio, Nykaa, and Meesho are supported.');
      return;
    }

    setStep('loading');
    
    // Simulate progressive loading states for UX
    setTimeout(() => setLoadingText('Scraping product...'), 800);
    setTimeout(() => setLoadingText('Extracting price...'), 1600);
    setTimeout(() => setLoadingText('AI matching...'), 2400);

    try {
      const res = await fetch('/api/competitors/preview', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productId, competitorUrl, trackedVariant })
      });

      const json = await res.json();
      
      if (!res.ok || !json.success) {
        setError(json.error || 'Failed to extract competitor');
        setStep('input');
        return;
      }

      setPreviewData(json.data);
      setStep('preview');
    } catch (err: any) {
      setError(err.message || String(err));
      setStep('input');
    }
  }

  async function handleSave() {
    setStep('loading');
    setLoadingText('Saving competitor...');
    setError(null);

    try {
      const res = await fetch('/api/competitors/add', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productId, competitorUrl, trackedVariant })
      });

      const json = await res.json();

      if (!res.ok) {
        throw new Error(json.error || json.message || 'Failed to save competitor');
      }

      router.refresh();
      handleClose();
    } catch (err: any) {
      setError(err.message);
      setStep('preview');
    }
  }

  return (
    <>
      <button 
        onClick={() => setIsOpen(true)}
        className="inline-flex items-center justify-center whitespace-nowrap text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 bg-primary text-primary-foreground shadow hover:bg-primary/90 h-9 px-4 py-2 rounded-md"
      >
        <Plus className="mr-2 h-4 w-4" /> Add Competitor URL
      </button>

      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-xl bg-background p-6 shadow-lg border overflow-hidden">
            <div className="flex flex-col space-y-1.5 mb-4">
              <h2 className="text-xl font-semibold tracking-tight">Add Competitor URL</h2>
              <p className="text-sm text-muted-foreground">Manually track a competitor for a specific product.</p>
            </div>

            {error && (
              <div className="p-3 mb-4 text-sm text-red-700 bg-red-100 rounded-md border border-red-200 flex items-start w-full">
                <AlertCircle className="w-4 h-4 mr-2 mt-0.5 shrink-0" />
                <div className="flex-1 min-w-0 overflow-auto">
                  <ErrorMessage error={error} />
                </div>
              </div>
            )}

            {step === 'input' && (
              <form onSubmit={handlePreview} className="space-y-4">
                <div className="space-y-2">
                  <label htmlFor="productId" className="text-sm font-medium leading-none">Select Base Product</label>
                  <select 
                    id="productId"
                    required
                    value={productId}
                    onChange={(e) => setProductId(e.target.value)}
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <option value="" disabled>-- Select a Product --</option>
                    {products.map(p => (
                      <option key={p.id} value={p.id}>{p.name} ({p.sku || p.id.substring(0,8)})</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-2">
                  <label htmlFor="competitorUrl" className="text-sm font-medium leading-none">Competitor Product URL</label>
                  <input 
                    id="competitorUrl"
                    type="url" 
                    placeholder="https://amazon.in/dp/B08XYZ..." 
                    required
                    value={competitorUrl}
                    onChange={(e) => setCompetitorUrl(e.target.value)}
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  />
                  {competitorUrl && !SUPPORTED_MARKETPLACES.find(d => competitorUrl.toLowerCase().includes(d)) && (
                    <p className="text-xs text-red-500 mt-1">Unsupported marketplace URL.</p>
                  )}
                </div>

                <div className="space-y-2">
                  <label htmlFor="trackedVariant" className="text-sm font-medium leading-none">Track Variant (Optional)</label>
                  <input 
                    id="trackedVariant"
                    type="text" 
                    placeholder="e.g. 40, XL, 256GB, Blue" 
                    value={trackedVariant}
                    onChange={(e) => setTrackedVariant(e.target.value)}
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  />
                </div>

                <div className="flex justify-end space-x-2 pt-4">
                  <button 
                    type="button" 
                    onClick={handleClose}
                    className="inline-flex items-center justify-center whitespace-nowrap text-sm font-medium transition-colors hover:bg-muted h-10 px-4 py-2 rounded-md border"
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit" 
                    className="inline-flex items-center justify-center whitespace-nowrap text-sm font-medium transition-colors bg-primary text-primary-foreground hover:bg-primary/90 h-10 px-4 py-2 rounded-md disabled:opacity-50"
                    disabled={!competitorUrl || !productId || !SUPPORTED_MARKETPLACES.find(d => competitorUrl.toLowerCase().includes(d))}
                  >
                    Preview Extracted Data
                  </button>
                </div>
              </form>
            )}

            {step === 'loading' && (
              <div className="flex flex-col items-center justify-center py-8 space-y-4">
                <Loader2 className="w-8 h-8 animate-spin text-primary" />
                <p className="text-sm font-medium text-muted-foreground animate-pulse">{loadingText}</p>
              </div>
            )}

            {step === 'preview' && previewData && (
              <div className="space-y-4 animate-in fade-in slide-in-from-bottom-2">
                <div className="p-4 bg-muted/50 rounded-lg border space-y-3">
                  <div className="flex items-start gap-4">
                    {previewData.image ? (
                      <img src={previewData.image} alt="Product" className="w-16 h-16 rounded-md object-cover border bg-background" />
                    ) : (
                      <div className="w-16 h-16 rounded-md bg-muted flex items-center justify-center text-xs font-bold text-muted-foreground">IMG</div>
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-sm line-clamp-2" title={previewData.title}>{previewData.title}</p>
                      <div className="flex items-center gap-2 mt-2">
                        <span className="text-lg font-bold">₹{previewData.current_price?.toLocaleString()}</span>
                        <span className="text-xs px-2 py-0.5 rounded-full bg-secondary text-secondary-foreground uppercase font-semibold">
                          {previewData.store_name}
                        </span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-2 text-sm pt-2 border-t">
                    <div className="flex flex-col">
                      <span className="text-muted-foreground text-xs">Stock Status</span>
                      <span className="font-medium">{previewData.stock_status?.replace('_', ' ')}</span>
                    </div>
                    {trackedVariant && (
                      <div className="flex flex-col">
                        <span className="text-muted-foreground text-xs">Variant Checked</span>
                        <span className="font-medium text-blue-600 truncate">{trackedVariant}</span>
                      </div>
                    )}
                    <div className="flex flex-col">
                      <span className="text-muted-foreground text-xs">AI Match Confidence</span>
                      <div className="flex items-center gap-1">
                        <span className={`font-bold ${previewData.match_score >= 90 ? 'text-green-600' : previewData.match_score >= 70 ? 'text-yellow-600' : 'text-red-600'}`}>
                          {previewData.match_score}%
                        </span>
                        {previewData.match_score >= 90 && <CheckCircle2 className="w-3 h-3 text-green-600" />}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex justify-end space-x-2 pt-2">
                  <button 
                    type="button" 
                    onClick={() => setStep('input')}
                    className="inline-flex items-center justify-center whitespace-nowrap text-sm font-medium transition-colors hover:bg-muted h-10 px-4 py-2 rounded-md border"
                  >
                    Back
                  </button>
                  <button 
                    type="button" 
                    onClick={handleSave}
                    className="inline-flex items-center justify-center whitespace-nowrap text-sm font-medium transition-colors bg-primary text-primary-foreground hover:bg-primary/90 h-10 px-4 py-2 rounded-md"
                  >
                    Save Competitor
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
