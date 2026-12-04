"use client";

import { useState } from "react";
import useSWR from "swr";
import { Mail, Phone, Bell, Save, CheckCircle } from "lucide-react";

const fetcher = (url: string) => fetch(url).then(res => res.json());

const EVENT_TYPES = [
  { id: 'PRICE_DROP', label: 'Price Drop', desc: 'When a competitor drops their price' },
  { id: 'PRICE_INCREASE', label: 'Price Increase', desc: 'When a competitor raises their price' },
  { id: 'OUT_OF_STOCK', label: 'Out of Stock', desc: 'When a competitor runs out of stock' },
  { id: 'BACK_IN_STOCK', label: 'Back in Stock', desc: 'When a competitor restocks' },
  { id: 'CRITICAL_ALERT', label: 'Critical AI Alert', desc: 'High priority AI recommendations' }
];

export default function SmartAlertsSettings() {
  const { data, mutate } = useSWR('/api/settings/preferences', fetcher);
  const [saving, setSaving] = useState<string | null>(null);

  const preferences = data?.preferences || [];

  const getPref = (eventId: string) => {
    return preferences.find((p: any) => p.event_type === eventId) || {
      email_enabled: false,
      whatsapp_enabled: false,
      browser_enabled: true
    };
  };

  const togglePreference = async (eventId: string, channel: 'email_enabled' | 'whatsapp_enabled' | 'browser_enabled') => {
    setSaving(eventId);
    const current = getPref(eventId);
    const updated = { ...current, [channel]: !current[channel], event_type: eventId };

    await fetch('/api/settings/preferences', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updated)
    });
    
    mutate();
    setTimeout(() => setSaving(null), 500);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Notification Preferences</h1>
        <p className="text-muted-foreground mt-1">Control exactly how you want to be notified for each event type.</p>
      </div>

      <div className="bg-card border rounded-lg overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-muted/40 text-muted-foreground text-xs uppercase">
              <tr>
                <th className="px-6 py-4 font-semibold w-1/2">Event Type</th>
                <th className="px-6 py-4 font-semibold text-center"><div className="flex flex-col items-center gap-1"><Mail className="w-4 h-4"/> Email</div></th>
                <th className="px-6 py-4 font-semibold text-center"><div className="flex flex-col items-center gap-1"><Phone className="w-4 h-4"/> WhatsApp</div></th>
                <th className="px-6 py-4 font-semibold text-center"><div className="flex flex-col items-center gap-1"><Bell className="w-4 h-4"/> Browser</div></th>
              </tr>
            </thead>
            <tbody className="divide-y border-t">
              {EVENT_TYPES.map((event) => {
                const pref = getPref(event.id);
                return (
                  <tr key={event.id} className="hover:bg-muted/20 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <div>
                          <p className="font-medium text-foreground">{event.label}</p>
                          <p className="text-muted-foreground text-xs mt-0.5">{event.desc}</p>
                        </div>
                        {saving === event.id && <CheckCircle className="w-4 h-4 text-green-500 animate-pulse ml-2" />}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <input 
                        type="checkbox" 
                        checked={pref.email_enabled}
                        onChange={() => togglePreference(event.id, 'email_enabled')}
                        className="w-4 h-4 rounded border-gray-300 text-primary focus:ring-primary"
                      />
                    </td>
                    <td className="px-6 py-4 text-center">
                      <input 
                        type="checkbox" 
                        checked={pref.whatsapp_enabled}
                        onChange={() => togglePreference(event.id, 'whatsapp_enabled')}
                        className="w-4 h-4 rounded border-gray-300 text-primary focus:ring-primary"
                      />
                    </td>
                    <td className="px-6 py-4 text-center">
                      <input 
                        type="checkbox" 
                        checked={pref.browser_enabled}
                        onChange={() => togglePreference(event.id, 'browser_enabled')}
                        className="w-4 h-4 rounded border-gray-300 text-primary focus:ring-primary"
                      />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
