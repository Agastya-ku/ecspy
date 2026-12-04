'use client';

import { useState } from 'react';
import { Pencil, Check, X } from 'lucide-react';
import { useRouter } from 'next/navigation';

interface ProductSizeBadgeProps {
  productId: string;
  initialSize?: string | null;
  productName?: string;
}

export default function ProductSizeBadge({
  productId,
  initialSize,
  productName
}: ProductSizeBadgeProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [size, setSize] = useState(initialSize || '');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  // Auto-detect size from product name if not manually set
  const detectedSize = !initialSize && productName
    ? (productName.match(/Size[:\s-]+([A-Za-z0-9\/\.]+)/i)?.[1] ||
       productName.match(/\b(XXS|XS|S|M|L|XL|2XL|3XL|4XL|XXL|XXXL|[3-4][0-8])\b/i)?.[1])
    : null;

  async function handleSave() {
    setLoading(true);
    try {
      const res = await fetch(`/api/products/${productId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ size: size.trim() || null })
      });

      if (!res.ok) {
        throw new Error('Failed to update size');
      }

      setIsEditing(false);
      router.refresh();
    } catch (err) {
      console.error(err);
      alert('Error updating product size');
    } finally {
      setLoading(false);
    }
  }

  if (isEditing) {
    return (
      <span className="inline-flex items-center gap-1">
        <span className="text-muted-foreground font-normal">Size:</span>
        <input
          type="text"
          value={size}
          onChange={(e) => setSize(e.target.value)}
          placeholder="e.g. 40, XL, M"
          className="w-20 px-1.5 py-0.5 text-[11px] border rounded bg-background text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
          autoFocus
          onKeyDown={(e) => {
            if (e.key === 'Enter') handleSave();
            if (e.key === 'Escape') setIsEditing(false);
          }}
        />
        <button
          onClick={handleSave}
          disabled={loading}
          className="p-0.5 text-green-600 hover:bg-green-50 rounded"
          title="Save"
        >
          <Check className="w-3 h-3" />
        </button>
        <button
          onClick={() => setIsEditing(false)}
          disabled={loading}
          className="p-0.5 text-muted-foreground hover:bg-muted rounded"
          title="Cancel"
        >
          <X className="w-3 h-3" />
        </button>
      </span>
    );
  }

  const displaySize = initialSize || detectedSize;

  return (
    <span className="inline-flex items-center gap-1 group">
      <span className="text-muted-foreground font-normal">Size:</span>
      <span className={`font-medium px-1.5 py-0.5 rounded text-[11px] border ${
        initialSize 
          ? 'bg-blue-50 text-blue-700 border-blue-200 font-semibold' 
          : displaySize 
          ? 'bg-muted text-foreground border-border/50' 
          : 'bg-muted/50 text-muted-foreground border-transparent italic'
      }`}>
        {displaySize || 'N/A'}
      </span>
      <button
        onClick={() => {
          setSize(initialSize || detectedSize || '');
          setIsEditing(true);
        }}
        className="p-0.5 text-muted-foreground hover:text-foreground hover:bg-muted rounded transition-colors opacity-80 group-hover:opacity-100"
        title="Manually enter or edit size option"
      >
        <Pencil className="w-3 h-3" />
      </button>
    </span>
  );
}
