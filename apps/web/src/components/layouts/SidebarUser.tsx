"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { LogOut } from "lucide-react";
import { useRouter } from "next/navigation";

export function SidebarUser() {
  const [user, setUser] = useState<{name: string, email: string, initials: string} | null>(null);
  const supabase = createClient();
  const router = useRouter();

  useEffect(() => {
    async function loadUser() {
      const { data: { user: authUser } } = await supabase.auth.getUser();
      if (!authUser) return;

      const { data: profile } = await supabase.from('profiles').select('full_name').eq('id', authUser.id).single();

      const email = authUser.email || '';
      const name = profile?.full_name || email.split('@')[0];
      const initials = name.substring(0, 2).toUpperCase();

      setUser({ name, email, initials });
    }
    loadUser();
  }, [supabase]);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    window.location.href = '/login';
  };

  if (!user) {
    return (
      <div className="p-4 border-t flex items-center gap-3">
        <div className="w-8 h-8 rounded-full bg-muted animate-pulse"></div>
        <div className="flex-1 space-y-2">
          <div className="h-3 bg-muted rounded w-3/4 animate-pulse"></div>
          <div className="h-2 bg-muted rounded w-1/2 animate-pulse"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 border-t group relative">
      <div className="flex items-center gap-3 px-3 py-2 rounded-md hover:bg-muted cursor-pointer transition-colors">
        <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-xs">
          {user.initials}
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium truncate">{user.name}</p>
          <p className="text-xs text-muted-foreground truncate">{user.email}</p>
        </div>
        
        {/* Logout Button (Appears on Hover) */}
        <button 
          onClick={handleLogout}
          className="absolute right-6 p-2 bg-background border rounded-md shadow-sm opacity-0 group-hover:opacity-100 transition-opacity hover:bg-destructive hover:text-destructive-foreground hover:border-destructive"
          title="Logout"
        >
          <LogOut className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
