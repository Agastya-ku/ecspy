"use client";

import Link from "next/link";
import { 
  LayoutDashboard, 
  Package, 
  Link as LinkIcon, 
  BarChart3, 
  Tags, 
  CreditCard, 
  Settings, 
  UserCircle, 
  HelpCircle,
  Bell,
  Users,
  Activity,
  LineChart,
  FileText,
  AlertTriangle,
  Play
} from "lucide-react";
import { usePathname } from "next/navigation";
import { useDemoStore } from "@/store/demo.store";

const SIDEBAR_ITEMS = [
  { label: "Dashboard", href: "/demo", icon: LayoutDashboard },
  { label: "Products", href: "/demo/products", icon: Package },
  { label: "Competitor Sources", href: "/demo/competitors", icon: Users },
  { label: "Dynamic Pricing", href: "/demo/pricing", icon: Tags },
  { label: "Monitoring Engine", href: "/demo/monitoring", icon: Activity },
  { label: "Insights & Analytics", href: "/demo/insights", icon: LineChart },
  { label: "AI Reports", href: "/demo/reports", icon: FileText },
];

export default function DemoLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const triggerDemoAlert = useDemoStore((state) => state.triggerDemoAlert);

  return (
    <div className="flex min-h-screen bg-muted/20 flex-col">
      {/* Top Demo Banner */}
      <div className="bg-yellow-500/10 border-b border-yellow-500/20 text-yellow-600 px-4 py-2.5 text-center text-sm font-medium z-30 flex items-center justify-center gap-2">
        <AlertTriangle className="w-4 h-4" />
        You are viewing demonstration data. No real monitoring is performed.
      </div>

      <div className="flex flex-1">
        {/* Sidebar */}
        <aside className="w-64 border-r bg-background flex-col hidden md:flex sticky top-0 h-[calc(100vh-45px)]">
          <div className="h-16 flex items-center px-6 border-b justify-between">
            <Link href="/demo" className="font-bold text-xl text-primary tracking-tight">ECSpy</Link>
            <span className="text-[10px] uppercase tracking-widest bg-primary/10 text-primary px-2 py-1 rounded font-bold">Demo Mode</span>
          </div>
          
          <div className="flex-1 py-6 px-3 flex flex-col gap-1 overflow-y-auto">
            <div className="px-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Core</div>
            {SIDEBAR_ITEMS.map((item) => {
              const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <Link key={item.href} href={item.href} className={`flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors ${isActive ? 'bg-primary/10 text-primary' : 'text-foreground hover:bg-muted'}`}>
                  <item.icon className="w-4 h-4" />
                  {item.label}
                </Link>
              );
            })}

            <div className="mt-auto pt-6 px-3">
              <button onClick={triggerDemoAlert} className="w-full mb-3 flex items-center justify-center gap-2 bg-secondary text-secondary-foreground text-sm font-bold py-2.5 rounded-lg border hover:bg-secondary/80 transition-colors">
                <Bell className="w-4 h-4" /> Trigger Demo Alert
              </button>
              <Link href="/register" className="w-full flex items-center justify-center gap-2 bg-primary text-primary-foreground text-sm font-bold py-2.5 rounded-lg hover:bg-primary/90 transition-colors">
                <Play className="w-4 h-4" /> Start Free 7-Day Trial
              </Link>
            </div>
          </div>
        </aside>

        {/* Main Content Area */}
        <main className="flex-1 flex flex-col min-w-0 h-[calc(100vh-45px)] overflow-y-auto">
          <header className="h-16 border-b bg-background flex items-center justify-between px-6 sticky top-0 z-10">
            <div className="md:hidden font-bold text-xl text-primary">ECSpy</div>
            <div className="hidden md:flex items-center gap-2">
               <span className="text-sm font-medium bg-muted px-2.5 py-1 rounded-md text-muted-foreground">ECSpy Demo Workspace</span>
            </div>
            <div className="flex items-center gap-4">
              <Link href="/register" className="md:hidden text-xs bg-primary text-primary-foreground px-3 py-1.5 rounded-md font-bold">Free Trial</Link>
            </div>
          </header>
          <div className="flex-1 p-6 lg:p-8 max-w-7xl mx-auto w-full">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
