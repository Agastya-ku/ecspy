'use client';

import { useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function ScanNowButton({ competitorId, productId }: { competitorId: string, productId: string }) {
  const [isScanning, setIsScanning] = useState(false);
  const router = useRouter();

  async function handleScan() {
    setIsScanning(true);
    try {
      const res = await fetch('/api/scan/product', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productId, competitorId })
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        alert(`Scan failed: ${data.error || 'Unknown error'}`);
        return;
      }
      
      // Refresh the page to get the updated DB rows
      router.refresh();
    } catch (err) {
      console.error(err);
    } finally {
      setIsScanning(false);
    }
  }

  return (
    <button 
      onClick={handleScan}
      disabled={isScanning}
      className={`p-2 rounded-md transition-colors border ${isScanning ? 'bg-muted text-muted-foreground' : 'hover:bg-primary/10 text-primary border-primary/20'}`}
      title="Force Update Price & Stock"
    >
      <RefreshCw className={`h-4 w-4 ${isScanning ? 'animate-spin' : ''}`} />
    </button>
  );
}
