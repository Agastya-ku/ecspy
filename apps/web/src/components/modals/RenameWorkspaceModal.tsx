"use client";

import { useGlobalStore } from '@/store/global.store';
import { X, CheckCircle2, AlertCircle } from 'lucide-react';
import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';

export function RenameWorkspaceModal({ isOpen, onClose }: { isOpen: boolean, onClose: () => void }) {
  const { workspaceName, setWorkspaceName } = useGlobalStore();
  const [name, setName] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setName(workspaceName);
      setError(null);
    }
  }, [isOpen, workspaceName]);

  if (!isOpen) return null;

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    
    if (trimmed.length < 3) {
      setError("Workspace name must be at least 3 characters.");
      return;
    }
    if (trimmed.length > 50) {
      setError("Workspace name cannot exceed 50 characters.");
      return;
    }

    setSaving(true);
    setError(null);

    try {
      const res = await fetch('/api/workspace/rename', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: trimmed })
      });

      const data = await res.json();
      
      if (!res.ok) {
        throw new Error(data.error || 'Failed to rename workspace');
      }

      setWorkspaceName(trimmed);
      setToast("Workspace renamed successfully.");
      setTimeout(() => {
        setToast(null);
        onClose();
      }, 1500);

    } catch (err: any) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm">
      <div className="bg-card w-full max-w-md border rounded-xl shadow-xl overflow-hidden relative animate-in fade-in zoom-in-95 duration-200">
        <button 
          onClick={onClose}
          disabled={saving}
          className="absolute top-4 right-4 text-muted-foreground hover:text-foreground transition-colors p-1 rounded-md hover:bg-muted disabled:opacity-50"
        >
          <X className="w-5 h-5" />
        </button>

        <form onSubmit={handleSave} className="p-6 space-y-6">
          <div>
            <h2 className="text-xl font-bold tracking-tight">Rename Workspace</h2>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-semibold">Workspace Name</label>
            <input 
              type="text" 
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="My Organization"
              className="w-full px-3 py-2 border rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
              disabled={saving}
            />
            {error && (
              <p className="text-sm text-destructive flex items-center gap-1 mt-1">
                <AlertCircle className="w-4 h-4" /> {error}
              </p>
            )}
            {toast && (
              <p className="text-sm text-green-600 flex items-center gap-1 mt-1">
                <CheckCircle2 className="w-4 h-4" /> {toast}
              </p>
            )}
          </div>

          <div className="flex gap-3 pt-2">
            <button 
              type="button"
              onClick={onClose}
              disabled={saving}
              className="flex-1 text-sm font-semibold border rounded-lg py-2.5 hover:bg-muted transition-colors disabled:opacity-50"
            >
              Cancel
            </button>
            <button 
              type="submit"
              disabled={saving}
              className="flex-1 text-sm font-semibold bg-primary text-primary-foreground rounded-lg py-2.5 hover:bg-primary/90 transition-colors disabled:opacity-50"
            >
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
