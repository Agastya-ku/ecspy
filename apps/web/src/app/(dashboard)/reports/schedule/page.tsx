"use client";

import { useState } from 'react';
import useSWR from 'swr';
import { CalendarClock, Plus, Loader2, Save, Trash2, Mail, Phone, Bell } from 'lucide-react';
import Link from 'next/link';

const fetcher = (url: string) => fetch(url).then(res => res.json());

export default function ReportSchedulePage() {
  const { data, error, mutate } = useSWR('/api/reports/schedule', fetcher);
  const schedules = data?.schedules || [];
  const isLoading = !data && !error;

  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    frequency: 'DAILY',
    time: '08:00',
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
    channels: ['DASHBOARD', 'EMAIL']
  });

  const handleSave = async () => {
    setSaving(true);
    try {
      await fetch('/api/reports/schedule', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form)
      });
      mutate();
    } catch (e) {
      console.error(e);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
            <CalendarClock className="w-6 h-6 text-primary" />
            Report Schedules
          </h1>
          <p className="text-muted-foreground mt-1 text-sm">Automate your AI Executive Reports generation and delivery.</p>
        </div>
      </div>

      {/* Create New Schedule */}
      <div className="bg-card border rounded-lg shadow-sm p-6">
        <h3 className="font-semibold text-lg mb-4">Create New Schedule</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium mb-1 block">Frequency</label>
              <select 
                value={form.frequency}
                onChange={e => setForm({...form, frequency: e.target.value})}
                className="w-full h-10 px-3 rounded-md border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
              >
                <option value="DAILY">Daily</option>
                <option value="WEEKLY">Weekly (Monday)</option>
                <option value="MONTHLY">Monthly (1st of Month)</option>
              </select>
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block">Time</label>
              <input 
                type="time" 
                value={form.time}
                onChange={e => setForm({...form, time: e.target.value})}
                className="w-full h-10 px-3 rounded-md border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
              />
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block">Timezone</label>
              <select 
                value={form.timezone}
                onChange={e => setForm({...form, timezone: e.target.value})}
                className="w-full h-10 px-3 rounded-md border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
              >
                <option value={Intl.DateTimeFormat().resolvedOptions().timeZone}>{Intl.DateTimeFormat().resolvedOptions().timeZone} (Local)</option>
                <option value="UTC">UTC</option>
                <option value="America/New_York">Eastern Time (ET)</option>
                <option value="Europe/London">London (GMT)</option>
                <option value="Asia/Kolkata">India (IST)</option>
              </select>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium mb-2 block">Delivery Channels</label>
              <div className="space-y-2">
                {['DASHBOARD', 'EMAIL', 'WHATSAPP'].map(ch => (
                  <label key={ch} className="flex items-center gap-2 p-2 border rounded cursor-pointer hover:bg-muted/50 transition-colors">
                    <input 
                      type="checkbox" 
                      className="w-4 h-4 rounded border-gray-300 text-primary focus:ring-primary"
                      checked={form.channels.includes(ch)}
                      onChange={e => {
                        if (e.target.checked) setForm({...form, channels: [...form.channels, ch]});
                        else setForm({...form, channels: form.channels.filter(c => c !== ch)});
                      }}
                    />
                    <span className="text-sm font-medium capitalize flex items-center gap-2">
                      {ch === 'DASHBOARD' ? <Bell className="w-4 h-4 text-muted-foreground"/> : 
                       ch === 'EMAIL' ? <Mail className="w-4 h-4 text-muted-foreground"/> : 
                       <Phone className="w-4 h-4 text-muted-foreground"/>}
                      {ch.toLowerCase()}
                    </span>
                  </label>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="mt-6 flex justify-end">
          <button 
            disabled={saving}
            onClick={handleSave}
            className="bg-primary text-primary-foreground px-6 py-2 rounded-md font-medium text-sm hover:bg-primary/90 flex items-center gap-2 transition-colors disabled:opacity-50"
          >
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            Save Schedule
          </button>
        </div>
      </div>

      {/* Active Schedules List */}
      <div>
        <h3 className="font-semibold text-lg mb-4">Active Schedules</h3>
        {isLoading ? (
          <div className="p-8 flex justify-center text-muted-foreground"><Loader2 className="w-6 h-6 animate-spin" /></div>
        ) : schedules.length === 0 ? (
          <div className="p-8 border rounded-lg border-dashed text-center text-muted-foreground text-sm">
            No active schedules. Create one above to automate your reports.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {schedules.map((s: any) => (
              <div key={s.id} className="bg-card border rounded-lg p-4 flex justify-between items-center group shadow-sm hover:shadow-md transition-all">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider
                      ${s.frequency === 'DAILY' ? 'bg-blue-500/10 text-blue-600' : 
                        s.frequency === 'WEEKLY' ? 'bg-purple-500/10 text-purple-600' : 'bg-orange-500/10 text-orange-600'}`}>
                      {s.frequency}
                    </span>
                    <span className="text-sm font-semibold">{s.time}</span>
                  </div>
                  <p className="text-xs text-muted-foreground">{s.timezone}</p>
                  <div className="flex gap-1 mt-2">
                    {s.channels.map((ch: string) => (
                      <span key={ch} className="text-[10px] bg-muted px-1.5 py-0.5 rounded font-medium text-muted-foreground">{ch}</span>
                    ))}
                  </div>
                </div>
                <button className="p-2 text-muted-foreground hover:text-destructive hover:bg-red-500/10 rounded-md transition-colors opacity-0 group-hover:opacity-100 focus:opacity-100">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

    </div>
  );
}
