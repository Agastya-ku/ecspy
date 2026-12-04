"use client";

import { useGlobalStore } from '@/store/global.store';
import { Mail, Phone, Clock, Copy, ExternalLink, X, CheckCircle2 } from 'lucide-react';
import { useState } from 'react';

export function ContactSalesModal() {
  const { isContactSalesOpen, closeContactSales } = useGlobalStore();
  const [copied, setCopied] = useState(false);

  if (!isContactSalesOpen) return null;

  const email = "sales@ecspy.ai";

  const handleCopy = () => {
    navigator.clipboard.writeText(email);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm">
      <div className="bg-card w-full max-w-md border rounded-xl shadow-xl overflow-hidden relative animate-in fade-in zoom-in-95 duration-200">
        <button 
          onClick={closeContactSales}
          className="absolute top-4 right-4 text-muted-foreground hover:text-foreground transition-colors p-1 rounded-md hover:bg-muted"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="p-6 space-y-6">
          <div>
            <h2 className="text-xl font-bold tracking-tight">Contact ECSpy Sales</h2>
            <p className="text-sm text-muted-foreground mt-1">Our team will help you choose the best plan for your business.</p>
          </div>

          <div className="space-y-4 bg-muted/30 p-4 rounded-lg border">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                <Mail className="w-4 h-4" />
              </div>
              <div>
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Email</p>
                <p className="font-medium">{email}</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                <Phone className="w-4 h-4" />
              </div>
              <div>
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Phone</p>
                <p className="font-medium">+91-XXXXXXXXXX</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                <Clock className="w-4 h-4" />
              </div>
              <div>
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Business Hours</p>
                <p className="font-medium">Monday–Friday</p>
                <p className="text-sm text-muted-foreground">9:00 AM – 6:00 PM IST</p>
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-3">
            <a 
              href={`mailto:${email}`}
              className="w-full flex items-center justify-center gap-2 bg-primary text-primary-foreground font-semibold py-2.5 rounded-lg hover:bg-primary/90 transition-colors"
            >
              <ExternalLink className="w-4 h-4" /> Open Mail App
            </a>
            <button 
              onClick={handleCopy}
              className="w-full flex items-center justify-center gap-2 bg-secondary text-secondary-foreground font-semibold py-2.5 rounded-lg hover:bg-secondary/80 transition-colors border"
            >
              {copied ? <CheckCircle2 className="w-4 h-4 text-green-600" /> : <Copy className="w-4 h-4" />}
              {copied ? 'Copied to Clipboard' : 'Copy Email'}
            </button>
            <button 
              onClick={closeContactSales}
              className="w-full text-sm font-semibold text-muted-foreground hover:text-foreground py-2 transition-colors"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
