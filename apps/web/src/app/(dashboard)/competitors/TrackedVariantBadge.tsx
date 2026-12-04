'use client';

import { useState } from 'react';
import { Pencil, Check, X, Tag } from 'lucide-react';
import { useRouter } from 'next/navigation';

interface TrackedVariantBadgeProps {
  competitorId: string;
  initialVariant?: string | null;
  productName?: string;
  competitorTitle?: string;
}

export default function TrackedVariantBadge({
  competitorId,
  initialVariant,
  productName,
  competitorTitle
}: TrackedVariantBadgeProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [variant, setVariant] = useState(initialVariant || '');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  // Auto-detect size from title if not set
  const detectedSize = !initialVariant
    ? (competitorTitle?.match(/Size[:\s-]+([A-Za-z0-9\/\.]+)/i)?.[1] ||
       competitorTitle?.match(/\b(XXS|XS|S|M|L|XL|2XL|3XL|4XL|XXL|XXXL|[3-4][0-8])\b/i)?.[1] ||
       productName?.match(/Size[:\s-]+([A-Za-z0-9\/\.]+)/i)?.[1] ||
       productName?.match(/\b(XXS|XS|S|M|L|XL|2XL|3XL|4XL|XXL|XXXL|[3-4][0-8])\b/i)?.[1])
    : null;

  async function handleSave() {
    setLoading(true);
    try {
      const res = await fetch(`/api/competitors/${competitorId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tracked_variant: variant.trim() || null })
      });

      if (!res.ok) {
        throw new Error('Failed to update size/variant');
      }

      setIsEditing(false);
      router.refresh();
    } catch (err) {
      console.error(err);
      alert('Error updating tracked variant');
    } finally {
      setLoading(false);
    }
  }

  if (isEditing) {
    return (
      <div className="flex flex-col items-center">
        <p className="text-xs text-muted-foreground mb-1 font-medium">Set Tracked Size</p>
        <div className="flex items-center gap-1">
          <input
            type="text"
            value={variant}
            onChange={(e) => setVariant(e.target.value)}
            placeholder="e.g. 40, XL, M"
            className="w-24 px-2 py-1 text-xs border rounded-md focus:outline-none focus:ring-1 focus:ring-primary bg-background text-foreground"
            autoFocus
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleSave();
              if (e.key === 'Escape') setIsEditing(false);
            }}
          />
          <button
            onClick={handleSave}
            disabled={loading}
            className="p-1 text-green-600 hover:bg-green-50 rounded transition-colors"
            title="Save"
          >
            <Check className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => setIsEditing(false)}
            disabled={loading}
            className="p-1 text-muted-foreground hover:bg-muted rounded transition-colors"
            title="Cancel"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    );
  }

  const displayVariant = initialVariant || (detectedSize ? `${detectedSize} (Auto)` : null);

  return (
    <div className="text-center group">
      <p className="text-xs text-muted-foreground mb-1 font-medium flex items-center justify-center gap-1">
        <span>Tracked Variant</span>
      </p>
      
      <div className="flex items-center justify-center gap-1.5">
        {displayVariant ? (
          <span
            title="Currently used for monitoring price and stock. Click pencil to edit."
            className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold ${
              initialVariant 
                ? 'bg-blue-600 text-white' 
                : 'bg-blue-100 text-blue-800 border border-blue-200'
            }`}
          >
            {initialVariant || detectedSize}
          </span>
        ) : (
          <span className="text-xs font-normal text-muted-foreground italic">
            N/A
          </span>
        )}

        <button
          onClick={() => {
            setVariant(initialVariant || detectedSize || '');
            setIsEditing(true);
          }}
          className="p-1 text-muted-foreground hover:text-foreground hover:bg-muted rounded transition-colors"
          title="Manually enter or change size/variant"
        >
          <Pencil className="w-3 h-3" />
        </button>
      </div>
    </div>
  );
}
