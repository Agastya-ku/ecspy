"use client";

import { useState } from 'react';
import { 
  Search, Book, PlayCircle, HelpCircle, FileText, 
  Mail, MessageSquare, ChevronDown, ChevronUp,
  Activity, CheckCircle2, Package, Users, Tags, Bell, Building, Code, X
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';

const FAQs = [
  {
    q: "How do I add competitors?",
    a: "Navigate to the 'Competitor Sources' page, click 'Add Source', paste the URL of the competitor's product page, and our AI will automatically map it to your product."
  },
  {
    q: "How often are products scanned?",
    a: "Scan frequency depends on your plan. Starter plans scan daily, Professional plans scan hourly, and Business plans scan in real-time."
  },
  {
    q: "Why is the price different than on the competitor website?",
    a: "Sometimes competitors use dynamic location-based pricing or hide prices behind JavaScript. ECSpy attempts to find the base price without shipping or localized taxes."
  },
  {
    q: "How do AI recommendations work?",
    a: "Our AI analyzes your cost margin, competitor pricing history, and market trends to suggest the optimal price point that maximizes revenue while keeping you competitive."
  },
  {
    q: "How do I upgrade my plan?",
    a: "Go to Settings > Billing, and click 'Upgrade' on the plan you desire. You will be securely redirected to our Stripe checkout portal."
  },
  {
    q: "How do I invite team members?",
    a: "Go to Settings > Team Workspace. Enter your colleague's email address and assign them an appropriate role (Admin, Manager, or Viewer)."
  },
  {
    q: "How do notifications work?",
    a: "You can configure notifications in your Profile. We support Email, Browser, and WhatsApp alerts for events like Price Drops, Out of Stock, or Weekly AI Summaries."
  }
];

const CARDS = [
  { title: "Getting Started", icon: PlayCircle, desc: "Quick setup guide" },
  { title: "Products", icon: Package, desc: "Managing your inventory" },
  { title: "Competitors", icon: Users, desc: "Tracking URLs & prices" },
  { title: "Dynamic Pricing", icon: Tags, desc: "Rules and automation" },
  { title: "AI Reports", icon: FileText, desc: "Executive summaries" },
  { title: "Notifications", icon: Bell, desc: "Alerts & webhooks" },
  { title: "Billing & Plans", icon: CreditCardIcon, desc: "Managing subscriptions" },
  { title: "Organizations", icon: Building, desc: "Team & workspaces" },
  { title: "API Access", icon: Code, desc: "Developer documentation" }
];

function CreditCardIcon(props: any) {
  return <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="20" height="14" x="2" y="5" rx="2"/><line x1="2" x2="22" y1="10" y2="10"/></svg>;
}

export default function HelpCenterPage() {
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [searchQuery, setSearchQuery] = useState("");
  const [showSupportModal, setShowSupportModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [supportForm, setSupportForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [toast, setToast] = useState<{message: string, type: 'success'|'error'} | null>(null);

  const supabase = createClient();

  const showToast = (message: string, type: 'success' | 'error') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const handleSupportSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    
    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) {
      showToast("You must be logged in to submit a request.", "error");
      setSubmitting(false);
      return;
    }

    const { error } = await supabase.from('support_requests').insert({
      user_id: user.id,
      name: supportForm.name,
      email: supportForm.email,
      subject: supportForm.subject,
      message: supportForm.message,
      status: 'OPEN'
    });

    setSubmitting(false);
    if (error) {
      showToast(error.message, 'error');
    } else {
      showToast("Support request submitted successfully. We'll be in touch soon.", "success");
      setShowSupportModal(false);
      setSupportForm({ name: '', email: '', subject: '', message: '' });
    }
  };

  const filteredCards = CARDS.filter(c => 
    c.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
    c.desc.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredFAQs = FAQs.filter(f => 
    f.q.toLowerCase().includes(searchQuery.toLowerCase()) || 
    f.a.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="max-w-5xl space-y-8 pb-20 relative">
      {toast && (
        <div className={`fixed bottom-4 right-4 px-4 py-3 rounded-md shadow-lg z-50 flex items-center gap-2 ${toast.type === 'error' ? 'bg-destructive text-destructive-foreground' : 'bg-green-600 text-white'}`}>
          <CheckCircle2 className="w-5 h-5" />
          <p className="font-medium text-sm">{toast.message}</p>
        </div>
      )}

      {showSupportModal && (
        <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-card border rounded-xl shadow-lg w-full max-w-md overflow-hidden relative">
            <button 
              onClick={() => setShowSupportModal(false)}
              className="absolute top-4 right-4 p-1 rounded-full hover:bg-muted text-muted-foreground"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="p-6 border-b">
              <h2 className="text-xl font-bold flex items-center gap-2">
                <MessageSquare className="w-5 h-5 text-primary" /> Contact Support
              </h2>
              <p className="text-sm text-muted-foreground mt-1">Submit a ticket and our enterprise team will get back to you.</p>
            </div>
            <form onSubmit={handleSupportSubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-sm font-medium">Name</label>
                  <input required type="text" value={supportForm.name} onChange={e => setSupportForm({...supportForm, name: e.target.value})} className="w-full px-3 py-2 border rounded-md text-sm" placeholder="John Doe" />
                </div>
                <div className="space-y-1">
                  <label className="text-sm font-medium">Email</label>
                  <input required type="email" value={supportForm.email} onChange={e => setSupportForm({...supportForm, email: e.target.value})} className="w-full px-3 py-2 border rounded-md text-sm" placeholder="john@company.com" />
                </div>
              </div>
              <div className="space-y-1">
                <label className="text-sm font-medium">Subject</label>
                <input required type="text" value={supportForm.subject} onChange={e => setSupportForm({...supportForm, subject: e.target.value})} className="w-full px-3 py-2 border rounded-md text-sm" placeholder="How do I setup webhooks?" />
              </div>
              <div className="space-y-1">
                <label className="text-sm font-medium">Message</label>
                <textarea required rows={4} value={supportForm.message} onChange={e => setSupportForm({...supportForm, message: e.target.value})} className="w-full px-3 py-2 border rounded-md text-sm resize-none" placeholder="Describe your issue in detail..."></textarea>
              </div>
              <div className="pt-2">
                <button disabled={submitting} type="submit" className="w-full bg-primary text-primary-foreground py-2 rounded-md text-sm font-bold hover:bg-primary/90 disabled:opacity-50">
                  {submitting ? "Submitting..." : "Submit Ticket"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Hero Header */}
      <div className="bg-primary/5 border border-primary/10 rounded-2xl p-10 text-center">
        <h1 className="text-3xl md:text-4xl font-bold tracking-tight mb-4">How can we help you?</h1>
        <div className="max-w-xl mx-auto relative">
          <Search className="w-5 h-5 absolute left-4 top-3.5 text-muted-foreground" />
          <input 
            type="text" 
            placeholder="Search documentation, tutorials, and FAQs..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-12 pr-4 py-3 rounded-full border shadow-sm text-base focus:outline-none focus:ring-2 focus:ring-primary/50"
          />
        </div>
      </div>

      {/* Quick Links Grid */}
      {filteredCards.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredCards.map((card, i) => (
            <div key={i} className="group p-4 border rounded-xl bg-card hover:border-primary/50 hover:shadow-sm cursor-pointer transition-all flex items-start gap-4">
              <div className="w-10 h-10 rounded bg-primary/10 flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                <card.icon className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-semibold text-sm">{card.title}</h3>
                <p className="text-xs text-muted-foreground mt-0.5">{card.desc}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      {searchQuery && filteredCards.length === 0 && filteredFAQs.length === 0 && (
        <div className="py-12 text-center bg-card border rounded-xl">
          <HelpCircle className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-50" />
          <h3 className="text-lg font-bold">No results found</h3>
          <p className="text-sm text-muted-foreground mt-1">We couldn't find anything matching "{searchQuery}".</p>
          <button onClick={() => setSearchQuery('')} className="mt-4 text-sm text-primary font-medium hover:underline">Clear search</button>
        </div>
      )}

      {(filteredFAQs.length > 0 || !searchQuery) && (
        <div className="grid md:grid-cols-3 gap-8 pt-8">
          {/* Left Column: FAQ */}
          <div className="md:col-span-2 space-y-6">
            <h2 className="text-2xl font-bold flex items-center gap-2">
              <HelpCircle className="w-6 h-6 text-primary" /> Frequently Asked Questions
            </h2>
            <div className="space-y-3">
              {filteredFAQs.map((faq, i) => (
                <div key={i} className="border rounded-lg bg-card overflow-hidden transition-all">
                  <button 
                    className="w-full px-5 py-4 text-left font-semibold text-sm flex justify-between items-center hover:bg-muted/50"
                    onClick={() => setOpenFaq(openFaq === i ? null : i)}
                  >
                    {faq.q}
                    {openFaq === i ? <ChevronUp className="w-4 h-4 text-muted-foreground" /> : <ChevronDown className="w-4 h-4 text-muted-foreground" />}
                  </button>
                  {openFaq === i && (
                    <div className="px-5 pb-4 text-sm text-muted-foreground leading-relaxed border-t pt-3">
                      {faq.a}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

        {/* Right Column: Support & Status */}
        <div className="space-y-6">
          {/* Contact Support */}
          <div className="bg-card border rounded-2xl p-6 relative overflow-hidden shadow-sm">
            <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full blur-2xl -mr-10 -mt-10"></div>
            <h3 className="font-bold text-lg mb-2 relative z-10">Still need help?</h3>
            <p className="text-sm text-muted-foreground mb-6 relative z-10">Our support team is available 24/7 to assist you with any technical issues.</p>
            <a href="mailto:support@ecspy.ai" className="w-full bg-primary text-primary-foreground font-semibold py-2.5 rounded-lg hover:bg-primary/90 transition-colors flex items-center justify-center gap-2 relative z-10">
              <Mail className="w-4 h-4" /> Contact Support
            </a>
            <p className="text-xs text-muted-foreground mt-4">support@ecspy.ai</p>
          </div>

          {/* System Status */}
          <div className="bg-card border rounded-lg p-6 shadow-sm">
            <h3 className="font-bold text-sm mb-4 flex items-center gap-2">
              <Activity className="w-4 h-4 text-primary" /> System Status
            </h3>
            <div className="space-y-3">
              {['API Gateway', 'Scraper Engine', 'Monitoring Queue', 'AI Service', 'Database'].map((sys, i) => (
                <div key={i} className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">{sys}</span>
                  <div className="flex items-center gap-1.5 text-green-600 font-medium text-xs">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Operational
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-4 pt-4 border-t text-center">
              <a href="#" className="text-xs text-primary font-medium hover:underline">View Historical Status</a>
            </div>
          </div>

          {/* Version Info */}
          <div className="text-center text-xs text-muted-foreground space-y-1 pt-4">
            <p className="font-semibold text-foreground">ECSpy v2.4.1 (Production)</p>
            <p>Build: ecspy-cloud-8f2a9b</p>
            <div className="flex justify-center gap-3 pt-2">
              <a href="#" className="hover:text-primary transition-colors">API Docs</a>
              <span>•</span>
              <a href="#" className="hover:text-primary transition-colors">Privacy</a>
              <span>•</span>
              <a href="#" className="hover:text-primary transition-colors">Terms</a>
            </div>
          </div>
        </div>
      </div>
      )}
    </div>
  );
}
