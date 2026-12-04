"use client";

import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';
import { CheckCircle2 } from 'lucide-react';

export default function SettingsPage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const supabase = createClient();
  const [toast, setToast] = useState<{message: string, type: 'success'|'error'} | null>(null);

  const [preferences, setPreferences] = useState({
    scanFrequency: 'Every 24 hours',
    theme: 'system',
    language: 'en-US',
    timezone: 'UTC',
    currency: 'INR',
    dateFormat: 'MM/DD/YYYY'
  });

  const showToast = (message: string, type: 'success' | 'error') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  useEffect(() => {
    async function loadPreferences() {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const { data: profile } = await supabase.from('profiles').select('preferences').eq('id', user.id).single();
        if (profile?.preferences) {
          setPreferences(prev => ({ ...prev, ...profile.preferences }));
        }
      }
      setLoading(false);
    }
    loadPreferences();
  }, []);

  const handleSave = async () => {
    setSaving(true);
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { error } = await supabase.from('profiles').update({
      preferences: preferences
    }).eq('id', user.id);

    setSaving(false);
    if (error) {
      showToast(error.message, 'error');
    } else {
      showToast("Preferences saved successfully.", "success");
    }
  };

  if (loading) {
    return <div className="p-8 flex justify-center"><div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin"></div></div>;
  }

  return (
    <div className="max-w-4xl space-y-6 relative">
      {toast && (
        <div className={`fixed bottom-4 right-4 px-4 py-3 rounded-md shadow-lg z-50 flex items-center gap-2 ${toast.type === 'error' ? 'bg-destructive text-destructive-foreground' : 'bg-green-600 text-white'}`}>
          <CheckCircle2 className="w-5 h-5" />
          <p className="font-medium text-sm">{toast.message}</p>
        </div>
      )}

      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
          <p className="text-muted-foreground mt-2">Manage your workspace and application preferences.</p>
        </div>
        <button 
          onClick={handleSave} 
          disabled={saving}
          className="bg-primary text-primary-foreground px-4 py-2 rounded-md text-sm font-medium hover:bg-primary/90 transition-colors disabled:opacity-50"
        >
          {saving ? "Saving..." : "Save Preferences"}
        </button>
      </div>

      <div className="rounded-xl border bg-card text-card-foreground shadow-sm">
        <div className="p-6 border-b">
          <h3 className="font-semibold">Crawler Configuration</h3>
          <p className="text-sm text-muted-foreground mt-1">Adjust how frequently we scan your competitor URLs.</p>
        </div>
        <div className="p-6 space-y-4">
          <div className="grid gap-2">
            <label className="text-sm font-medium">Scan Frequency</label>
            <select 
              value={preferences.scanFrequency}
              onChange={e => setPreferences({...preferences, scanFrequency: e.target.value})}
              className="flex h-10 w-full md:w-1/2 items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
            >
              <option>Every 24 hours</option>
              <option>Every 12 hours</option>
              <option>Every 6 hours (Pro)</option>
              <option>Real-time (Enterprise)</option>
            </select>
          </div>
        </div>
      </div>

      <div className="rounded-xl border bg-card text-card-foreground shadow-sm">
        <div className="p-6 border-b">
          <h3 className="font-semibold">Application Preferences</h3>
          <p className="text-sm text-muted-foreground mt-1">Configure your personal experience across the app.</p>
        </div>
        <div className="p-6 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="grid gap-2">
              <label className="text-sm font-medium">Theme</label>
              <select 
                value={preferences.theme}
                onChange={e => setPreferences({...preferences, theme: e.target.value})}
                className="flex h-10 w-full items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              >
                <option value="system">System Default</option>
                <option value="light">Light</option>
                <option value="dark">Dark</option>
              </select>
            </div>
            <div className="grid gap-2">
              <label className="text-sm font-medium">Time Zone</label>
              <select 
                value={preferences.timezone}
                onChange={e => setPreferences({...preferences, timezone: e.target.value})}
                className="flex h-10 w-full items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              >
                <option value="UTC">UTC (Universal Coordinated Time)</option>
                <option value="America/New_York">Eastern Time (US & Canada)</option>
                <option value="America/Chicago">Central Time (US & Canada)</option>
                <option value="America/Los_Angeles">Pacific Time (US & Canada)</option>
                <option value="Europe/London">London</option>
                <option value="Asia/Kolkata">India Standard Time</option>
              </select>
            </div>
            <div className="grid gap-2">
              <label className="text-sm font-medium">Language</label>
              <select 
                value={preferences.language}
                onChange={e => setPreferences({...preferences, language: e.target.value})}
                className="flex h-10 w-full items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              >
                <option value="en-US">English (US)</option>
                <option value="en-UK">English (UK)</option>
                <option value="es">Spanish</option>
                <option value="fr">French</option>
              </select>
            </div>
            <div className="grid gap-2">
              <label className="text-sm font-medium">Date Format</label>
              <select 
                value={preferences.dateFormat}
                onChange={e => setPreferences({...preferences, dateFormat: e.target.value})}
                className="flex h-10 w-full items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              >
                <option value="MM/DD/YYYY">MM/DD/YYYY</option>
                <option value="DD/MM/YYYY">DD/MM/YYYY</option>
                <option value="YYYY-MM-DD">YYYY-MM-DD</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      <div className="rounded-xl border bg-card text-card-foreground shadow-sm">
        <div className="p-6 border-b flex justify-between items-center">
          <div>
            <h3 className="font-semibold">Alert Preferences</h3>
            <p className="text-sm text-muted-foreground mt-1">Configure when and how you receive notifications.</p>
          </div>
        </div>
        <div className="p-6 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <a href="/settings/alerts" className="block p-4 border rounded-lg hover:border-primary transition-colors group">
              <h4 className="font-medium group-hover:text-primary transition-colors">Notification Preferences</h4>
              <p className="text-sm text-muted-foreground mt-1">Manage Email, WhatsApp, and Browser alerts per event type.</p>
            </a>
            <a href="/settings/test-notifications" className="block p-4 border rounded-lg hover:border-primary transition-colors group">
              <h4 className="font-medium group-hover:text-primary transition-colors">Test Deliveries</h4>
              <p className="text-sm text-muted-foreground mt-1">Verify your delivery infrastructure is working correctly.</p>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
