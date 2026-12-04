"use client";

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Settings2, Activity, History } from 'lucide-react';

export default function PricingLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  const tabs = [
    { name: 'Dashboard', href: '/pricing', icon: Activity },
    { name: 'Smart Rules', href: '/pricing/rules', icon: Settings2 },
    { name: 'Audit Log', href: '/pricing/history', icon: History },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Pricing Automation</h1>
        <p className="text-muted-foreground mt-2">Intelligent price recommendations, simulation, and automation rules.</p>
      </div>

      <div className="border-b border-border">
        <nav className="-mb-px flex space-x-8" aria-label="Tabs">
          {tabs.map((tab) => {
            const isActive = pathname === tab.href;
            const Icon = tab.icon;
            return (
              <Link
                key={tab.name}
                href={tab.href}
                className={`
                  whitespace-nowrap flex items-center py-4 px-1 border-b-2 font-medium text-sm
                  ${isActive 
                    ? 'border-primary text-primary' 
                    : 'border-transparent text-muted-foreground hover:text-foreground hover:border-muted'}
                `}
              >
                <Icon className={`mr-2 h-4 w-4 ${isActive ? 'text-primary' : 'text-muted-foreground'}`} />
                {tab.name}
              </Link>
            );
          })}
        </nav>
      </div>

      <div>
        {children}
      </div>
    </div>
  );
}
