"use client";

import { useState } from "react";
import { Mail, Phone, Bell, Send, Loader2, CheckCircle, XCircle } from "lucide-react";

export default function TestNotificationsPage() {
  const [loading, setLoading] = useState<string | null>(null);
  const [logs, setLogs] = useState<{ channel: string, status: 'SUCCESS' | 'FAILED', response: string }[]>([]);

  const handleTest = async (channel: string) => {
    setLoading(channel);
    try {
      const res = await fetch('/api/settings/test-delivery', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ channel })
      });
      const data = await res.json();
      
      setLogs(prev => [{
        channel,
        status: data.success ? 'SUCCESS' : 'FAILED',
        response: data.message || JSON.stringify(data.error)
      }, ...prev]);

      if (channel === 'BROWSER' && "Notification" in window && Notification.permission === "granted") {
        new Notification("ECSpy Test", { body: "This is a browser notification test.", icon: "/favicon.ico" });
      }

    } catch (e: any) {
      setLogs(prev => [{
        channel,
        status: 'FAILED',
        response: e.message
      }, ...prev]);
    } finally {
      setLoading(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Test Deliveries</h1>
        <p className="text-muted-foreground mt-1">Verify that your Email, WhatsApp, and Browser channels are correctly configured.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Email Test */}
        <div className="bg-card border rounded-lg p-5 flex flex-col items-center justify-center text-center space-y-4">
          <div className="w-12 h-12 rounded-full bg-red-500/10 flex items-center justify-center text-red-500">
            <Mail className="w-6 h-6" />
          </div>
          <div>
            <h3 className="font-semibold text-lg">Email Delivery</h3>
            <p className="text-xs text-muted-foreground mt-1">Test Resend API integration</p>
          </div>
          <button 
            disabled={loading === 'EMAIL'}
            onClick={() => handleTest('EMAIL')}
            className="w-full bg-secondary text-secondary-foreground py-2 rounded-md font-medium text-sm hover:bg-secondary/80 flex justify-center items-center gap-2"
          >
            {loading === 'EMAIL' ? <Loader2 className="w-4 h-4 animate-spin" /> : <><Send className="w-4 h-4" /> Send Test</>}
          </button>
        </div>

        {/* WhatsApp Test */}
        <div className="bg-card border rounded-lg p-5 flex flex-col items-center justify-center text-center space-y-4">
          <div className="w-12 h-12 rounded-full bg-green-500/10 flex items-center justify-center text-green-500">
            <Phone className="w-6 h-6" />
          </div>
          <div>
            <h3 className="font-semibold text-lg">WhatsApp Delivery</h3>
            <p className="text-xs text-muted-foreground mt-1">Test Meta Cloud API integration</p>
          </div>
          <button 
            disabled={loading === 'WHATSAPP'}
            onClick={() => handleTest('WHATSAPP')}
            className="w-full bg-secondary text-secondary-foreground py-2 rounded-md font-medium text-sm hover:bg-secondary/80 flex justify-center items-center gap-2"
          >
            {loading === 'WHATSAPP' ? <Loader2 className="w-4 h-4 animate-spin" /> : <><Send className="w-4 h-4" /> Send Test</>}
          </button>
        </div>

        {/* Browser Test */}
        <div className="bg-card border rounded-lg p-5 flex flex-col items-center justify-center text-center space-y-4">
          <div className="w-12 h-12 rounded-full bg-blue-500/10 flex items-center justify-center text-blue-500">
            <Bell className="w-6 h-6" />
          </div>
          <div>
            <h3 className="font-semibold text-lg">Browser Push</h3>
            <p className="text-xs text-muted-foreground mt-1">Test HTML5 Notifications</p>
          </div>
          <button 
            disabled={loading === 'BROWSER'}
            onClick={() => handleTest('BROWSER')}
            className="w-full bg-secondary text-secondary-foreground py-2 rounded-md font-medium text-sm hover:bg-secondary/80 flex justify-center items-center gap-2"
          >
            {loading === 'BROWSER' ? <Loader2 className="w-4 h-4 animate-spin" /> : <><Send className="w-4 h-4" /> Send Test</>}
          </button>
        </div>

      </div>

      {/* Logs */}
      <div className="bg-card border rounded-lg overflow-hidden shadow-sm mt-8">
        <div className="p-4 border-b bg-muted/20">
          <h2 className="font-semibold">Delivery Test Logs</h2>
        </div>
        <div className="p-0">
          {logs.length === 0 ? (
            <p className="p-6 text-center text-sm text-muted-foreground italic">No tests run yet.</p>
          ) : (
            <ul className="divide-y">
              {logs.map((log, i) => (
                <li key={i} className="p-4 flex gap-4 text-sm">
                  {log.status === 'SUCCESS' ? <CheckCircle className="w-5 h-5 text-green-500 shrink-0" /> : <XCircle className="w-5 h-5 text-destructive shrink-0" />}
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-foreground">{log.channel} Test <span className="text-muted-foreground font-normal ml-2">{new Date().toLocaleTimeString()}</span></p>
                    <p className="text-xs text-muted-foreground mt-1 font-mono bg-muted/30 p-2 rounded">{log.response}</p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

    </div>
  );
}
