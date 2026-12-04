'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { AlertTriangle, X, CheckCircle2 } from 'lucide-react';

export default function SubscriptionBanner({ isTrialExpired, isCanceled }: { isTrialExpired: boolean, isCanceled: boolean }) {
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    if (isTrialExpired || isCanceled) {
      // Check if they dismissed it this session
      const dismissed = sessionStorage.getItem('subscription_popup_dismissed');
      if (!dismissed) {
        setIsOpen(true);
      }
    }
  }, [isTrialExpired, isCanceled]);

  if (!isOpen) {
    if (isTrialExpired || isCanceled) {
      return (
        <div className="bg-gradient-to-r from-red-600 to-rose-600 text-white px-4 py-2.5 text-center text-sm font-medium shadow-sm flex items-center justify-center gap-2">
          <AlertTriangle className="w-4 h-4" />
          {isTrialExpired ? "Your free trial has expired." : "Your subscription is inactive."} 
          <span className="opacity-90">Automated tracking is paused.</span>
          <Link href="/settings/billing" className="ml-2 bg-white text-red-600 px-3 py-0.5 rounded-full text-xs font-bold hover:bg-red-50 transition-colors">
            Upgrade Now
          </Link>
        </div>
      );
    }
    return null;
  }

  return (
    <>
      <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 transition-opacity" />
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
        <div className="bg-background rounded-2xl shadow-2xl max-w-md w-full overflow-hidden animate-in fade-in zoom-in-95 duration-200">
          <div className="bg-gradient-to-br from-red-500 to-rose-600 p-6 text-white text-center relative">
            <button 
              onClick={() => { setIsOpen(false); sessionStorage.setItem('subscription_popup_dismissed', 'true'); }}
              className="absolute top-4 right-4 text-white/80 hover:text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-4 backdrop-blur-md">
              <AlertTriangle className="w-8 h-8 text-white" />
            </div>
            <h2 className="text-2xl font-bold mb-2">Automated Tracking Paused</h2>
            <p className="text-red-100 text-sm">
              {isTrialExpired 
                ? "Your 7-day free trial has come to an end. We hope you enjoyed ECSpy!" 
                : "Your subscription is currently inactive."}
            </p>
          </div>
          <div className="p-6 bg-card">
            <h3 className="font-semibold text-foreground mb-4">What happens now?</h3>
            <ul className="space-y-3 mb-6">
              <li className="flex items-start gap-3 text-sm text-muted-foreground">
                <CheckCircle2 className="w-5 h-5 text-muted-foreground shrink-0" />
                <span>You still have access to your dashboard and historical data.</span>
              </li>
              <li className="flex items-start gap-3 text-sm text-muted-foreground">
                <X className="w-5 h-5 text-red-500 shrink-0" />
                <span>The background crawler has stopped scanning your products.</span>
              </li>
              <li className="flex items-start gap-3 text-sm text-muted-foreground">
                <X className="w-5 h-5 text-red-500 shrink-0" />
                <span>Email and WhatsApp alerts have been disabled.</span>
              </li>
            </ul>
            <div className="flex gap-3">
              <button 
                onClick={() => { setIsOpen(false); sessionStorage.setItem('subscription_popup_dismissed', 'true'); }}
                className="flex-1 px-4 py-2 border rounded-xl text-sm font-medium hover:bg-muted transition-colors"
              >
                Dismiss
              </button>
              <Link 
                href="/settings/billing" 
                className="flex-1 px-4 py-2 bg-primary text-primary-foreground rounded-xl text-sm font-medium text-center hover:bg-primary/90 transition-colors shadow-md hover:shadow-lg"
              >
                View Plans
              </Link>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
