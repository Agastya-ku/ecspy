import Link from "next/link";
import { PlayCircle, CheckCircle2 } from "lucide-react";

export default function DemoVideoPage() {
  return (
    <div className="flex min-h-screen flex-col">
      {/* Header */}
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur">
        <div className="container flex h-16 items-center justify-between">
          <Link href="/" className="font-bold text-xl tracking-tight text-primary">
            ECSpy
          </Link>
          <div className="flex items-center gap-4">
            <Link href="/demo" className="text-sm font-medium flex items-center gap-1 hover:text-primary transition-colors">
              <span className="text-primary">▶</span> Live Demo
            </Link>
            <Link href="/register" className="text-sm font-medium bg-primary text-primary-foreground px-4 py-2 rounded-md hover:bg-primary/90 transition-colors">
              Start Free Trial
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1 py-12 md:py-24 bg-muted/20">
        <div className="container max-w-5xl">
          <div className="text-center mb-12">
            <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight mb-4">See ECSpy in Action</h1>
            <p className="text-xl text-muted-foreground">Watch a complete walkthrough of our AI Retail Intelligence platform.</p>
          </div>

          <div className="rounded-xl overflow-hidden border bg-black shadow-2xl aspect-video relative flex items-center justify-center mb-16 group cursor-pointer">
             <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
             <PlayCircle className="w-20 h-20 text-white opacity-80 group-hover:opacity-100 group-hover:scale-110 transition-all z-10" />
             <div className="absolute bottom-6 left-6 z-10 text-white text-left">
                <h3 className="font-bold text-lg">ECSpy Complete Walkthrough</h3>
                <p className="text-sm opacity-80">2:45</p>
             </div>
          </div>

          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-3xl font-bold mb-6">What you'll learn in this video</h2>
              <ul className="space-y-4">
                {['Dashboard & Market Overview', 'Adding & Tracking Products', 'Discovering Competitors Automatically', 'Real-time Monitoring & Alerts', 'Generating AI Reports', 'Dynamic Pricing Rules (Preview)'].map((item, i) => (
                  <li key={i} className="flex items-center gap-3">
                    <CheckCircle2 className="w-5 h-5 text-primary shrink-0" />
                    <span className="font-medium text-muted-foreground">{item}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="bg-card border rounded-xl p-8 text-center space-y-6 shadow-sm">
              <h3 className="text-2xl font-bold">Ready to dominate your market?</h3>
              <p className="text-muted-foreground">Experience the power of automated competitor tracking with a full-featured 7-day trial.</p>
              <Link href="/register" className="flex items-center justify-center w-full bg-primary text-primary-foreground font-bold py-3 rounded-lg hover:bg-primary/90 transition-colors">
                Start Your Free 7-Day Trial
              </Link>
              <Link href="/demo" className="block text-sm font-medium text-muted-foreground hover:text-primary transition-colors">
                Or explore the interactive Live Demo →
              </Link>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
