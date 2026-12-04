'use client';

import { useState } from 'react';
import { Trash2 } from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function DeleteCompetitorButton({ competitorId }: { competitorId: string }) {
  const [isDeleting, setIsDeleting] = useState(false);
  const router = useRouter();

  async function handleDelete() {
    if (!confirm('Are you sure you want to stop tracking this competitor?')) return;
    
    setIsDeleting(true);
    try {
      const res = await fetch(`/api/competitors/${competitorId}`, {
        method: 'DELETE',
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        alert(`Delete failed: ${data.error || 'Unknown error'}`);
        return;
      }
      
      router.refresh();
    } catch (err) {
      console.error(err);
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <button 
      onClick={handleDelete}
      disabled={isDeleting}
      className={`p-2 rounded-md transition-colors border hover:bg-destructive/10 text-destructive border-destructive/20 ml-2`}
      title="Stop Tracking"
    >
      <Trash2 className="h-4 w-4" />
    </button>
  );
}
