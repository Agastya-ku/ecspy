"use client";

import Link from 'next/link';
import { MailCheck } from 'lucide-react';

export default function VerifyPage() {
  return (
    <div className="min-h-screen bg-muted/30 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        
        <div className="bg-card border rounded-2xl shadow-sm overflow-hidden text-center p-10">
          <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-6">
            <MailCheck className="w-8 h-8 text-primary" />
          </div>
          
          <h1 className="text-2xl font-bold tracking-tight mb-2">Check your email</h1>
          <p className="text-muted-foreground mb-8">
            We've sent a verification link to your email address. Please click the link to verify your account and sign in.
          </p>

          <Link 
            href="/login"
            className="w-full inline-flex items-center justify-center bg-primary text-primary-foreground font-medium py-2.5 px-4 rounded-lg hover:bg-primary/90 transition-colors"
          >
            Return to Login
          </Link>
        </div>

      </div>
    </div>
  );
}
