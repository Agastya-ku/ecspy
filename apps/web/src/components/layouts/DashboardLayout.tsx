import Link from "next/link";
import { NotificationBell } from "@/components/NotificationBell";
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
  FileText
} from "lucide-react";
import { SidebarUser } from "./SidebarUser";

const SIDEBAR_ITEMS = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { label: "Products", href: "/products", icon: Package },
  { label: "Competitor Sources", href: "/competitors", icon: Users },
  { label: "Dynamic Pricing", href: "/pricing", icon: Tags },
  { label: "Monitoring Engine", href: "/monitoring", icon: Activity },
  { label: "Insights & Analytics", href: "/insights", icon: LineChart },
  { label: "AI Reports", href: "/reports", icon: FileText },
];

const BOTTOM_ITEMS = [
  { label: "Team", href: "/settings/team", icon: Users },
  { label: "Billing", href: "/settings/billing", icon: CreditCard },
  { label: "Settings", href: "/settings", icon: Settings },
  { label: "Profile", href: "/profile", icon: UserCircle },
  { label: "Help Center", href: "/help", icon: HelpCircle },
];
import { SubscriptionService } from "@/lib/services/subscription.service";
import { WorkspaceInitializer } from "@/components/WorkspaceInitializer";
import SubscriptionBanner from "@/components/billing/SubscriptionBanner";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const subscription = await SubscriptionService.getCurrentSubscription().catch(() => null);

  return (
    <div className="flex min-h-screen bg-muted/20">
      <WorkspaceInitializer />
      {/* Prisync Inspired Persistent Sidebar */}
      <aside className="w-64 border-r bg-background flex-col hidden md:flex sticky top-0 h-screen">
        <div className="h-16 flex items-center px-6 border-b">
          <Link href="/dashboard" className="font-bold text-xl text-primary tracking-tight">ECSpy</Link>
        </div>
        
        <div className="flex-1 py-6 px-3 flex flex-col gap-1 overflow-y-auto">
          <div className="px-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Core</div>
          {SIDEBAR_ITEMS.map((item) => (
            <Link key={item.href} href={item.href} className="flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium text-foreground hover:bg-muted transition-colors">
              <item.icon className="w-4 h-4 text-muted-foreground" />
              {item.label}
            </Link>
          ))}

          <div className="mt-8 px-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Account</div>
          {BOTTOM_ITEMS.map((item) => (
            <Link key={item.href} href={item.href} className="flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium text-foreground hover:bg-muted transition-colors">
              <item.icon className="w-4 h-4 text-muted-foreground" />
              {item.label}
            </Link>
          ))}
        </div>
        
        <SidebarUser />
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col min-w-0 relative">
        <SubscriptionBanner 
          isTrialExpired={subscription?.isTrialExpired || false} 
          isCanceled={subscription?.isCanceled || false} 
        />
        <header className="h-16 border-b bg-background flex items-center justify-between px-6 sticky top-0 z-10">
          <div className="md:hidden font-bold text-xl text-primary">ECSpy</div>
          <div className="hidden md:flex items-center text-sm text-muted-foreground">
             {/* Breadcrumbs placeholder */}
             <span>Overview</span>
          </div>
          <div className="flex items-center gap-4">
             <NotificationBell />
          </div>
        </header>
        <div className="flex-1 p-6 lg:p-8 max-w-7xl mx-auto w-full">
          {children}
        </div>
      </main>
    </div>
  );
}
