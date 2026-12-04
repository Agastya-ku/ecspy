"use client";

import { useState, useEffect } from 'react';
import { Users, UserPlus, Building, Trash2, Mail, ShieldAlert, CheckCircle2 } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { useGlobalStore } from '@/store/global.store';

export default function TeamWorkspacesPage() {
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('VIEWER');
  const [inviting, setInviting] = useState(false);
  const [loading, setLoading] = useState(true);
  
  const { workspaceName } = useGlobalStore();
  const [members, setMembers] = useState<any[]>([]);
  const [toast, setToast] = useState<{message: string, type: 'success'|'error'} | null>(null);

  const supabase = createClient();

  const showToast = (message: string, type: 'success' | 'error') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const loadData = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const [profileRes, teamRes] = await Promise.all([
      supabase.from('profiles').select('company_name, full_name').eq('id', user.id).single(),
      supabase.from('team_members').select('*').eq('owner_id', user.id).order('created_at', { ascending: false })
    ]);

    // Workspace name is now handled by the global store

    // Add the owner to the top of the list for display
    const ownerMember = {
      id: user.id,
      email: user.email,
      role: 'OWNER',
      name: profileRes.data?.full_name || 'You'
    };

    setMembers([ownerMember, ...(teamRes.data || [])]);
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setInviting(true);
    
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      setInviting(false);
      return;
    }

    const { error } = await supabase.from('team_members').insert({
      owner_id: user.id,
      email,
      role,
      name: email.split('@')[0]
    });

    setInviting(false);
    
    if (error) {
      showToast(error.message, 'error');
    } else {
      showToast(`Invitation sent to ${email}`, 'success');
      setEmail('');
      loadData();
    }
  };

  const handleRemove = async (id: string) => {
    if (!confirm("Are you sure you want to remove this member?")) return;
    const { error } = await supabase.from('team_members').delete().eq('id', id);
    if (error) {
      showToast(error.message, 'error');
    } else {
      showToast('Member removed successfully', 'success');
      loadData();
    }
  };

  if (loading) {
    return <div className="p-8 flex justify-center"><div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin"></div></div>;
  }

  return (
    <div className="max-w-4xl space-y-8 pb-20 relative">
      {toast && (
        <div className={`fixed bottom-4 right-4 px-4 py-3 rounded-md shadow-lg z-50 flex items-center gap-2 ${toast.type === 'error' ? 'bg-destructive text-destructive-foreground' : 'bg-green-600 text-white'}`}>
          <CheckCircle2 className="w-5 h-5" />
          <p className="font-medium text-sm">{toast.message}</p>
        </div>
      )}
      
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Team Workspace</h1>
        <p className="text-muted-foreground mt-2">Manage your organization members and their access levels.</p>
      </div>

      {/* Organization Info */}
      <div className="bg-card border rounded-lg p-6 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center text-primary">
            <Building className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-lg font-bold">{workspaceName || 'Loading...'}</h2>
            <p className="text-sm text-muted-foreground">Free Plan • {members.length} Member{members.length !== 1 && 's'}</p>
          </div>
        </div>
        <button 
          onClick={() => window.dispatchEvent(new Event('open-rename-modal'))}
          className="text-sm font-medium border px-4 py-2 rounded-md hover:bg-muted transition-colors"
        >
          Rename Workspace
        </button>
      </div>

      {/* Invite Member */}
      <div className="bg-card border rounded-lg p-6">
        <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
          <UserPlus className="w-5 h-5 text-primary" /> Invite New Member
        </h3>
        <form onSubmit={handleInvite} className="flex gap-4 items-end">
          <div className="flex-1">
            <label className="text-sm font-medium mb-1 block">Email Address</label>
            <div className="relative">
              <Mail className="w-4 h-4 absolute left-3 top-3 text-muted-foreground" />
              <input 
                type="email" 
                required
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="colleague@company.com"
                className="w-full pl-9 pr-3 py-2 border rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
              />
            </div>
          </div>
          <div className="w-48">
            <label className="text-sm font-medium mb-1 block">Role</label>
            <select 
              value={role}
              onChange={e => setRole(e.target.value)}
              className="w-full px-3 py-2 border rounded-md text-sm bg-background focus:outline-none focus:ring-2 focus:ring-primary/50"
            >
              <option value="ADMIN">Admin</option>
              <option value="MANAGER">Manager</option>
              <option value="VIEWER">Viewer</option>
            </select>
          </div>
          <button 
            type="submit" 
            disabled={inviting}
            className="bg-primary text-primary-foreground px-6 py-2 rounded-md font-medium text-sm hover:bg-primary/90 disabled:opacity-50"
          >
            {inviting ? 'Sending...' : 'Send Invite'}
          </button>
        </form>

        <div className="mt-4 p-3 bg-blue-50 text-blue-800 rounded-md text-xs flex gap-2 items-start">
          <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
          <p><strong>Admins</strong> can manage billing and billing settings. <strong>Managers</strong> can add/edit products and rules. <strong>Viewers</strong> have read-only access to dashboards and reports.</p>
        </div>
      </div>

      {/* Members List */}
      <div className="bg-card border rounded-lg overflow-hidden">
        <div className="p-4 border-b bg-muted/20">
          <h3 className="text-lg font-semibold flex items-center gap-2">
            <Users className="w-5 h-5" /> Current Members
          </h3>
        </div>
        <table className="w-full text-sm text-left">
          <thead className="bg-muted/40 text-muted-foreground text-xs uppercase">
            <tr>
              <th className="px-6 py-3 font-semibold">User</th>
              <th className="px-6 py-3 font-semibold">Role</th>
              <th className="px-6 py-3 font-semibold text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y border-t">
            {members.map((member) => (
              <tr key={member.id} className="hover:bg-muted/20">
                <td className="px-6 py-4">
                  <div className="font-medium">{member.name}</div>
                  <div className="text-xs text-muted-foreground">{member.email}</div>
                </td>
                <td className="px-6 py-4">
                  <span className={`px-2 py-1 text-[10px] font-bold uppercase rounded ${
                    member.role === 'OWNER' ? 'bg-purple-100 text-purple-700' :
                    member.role === 'ADMIN' ? 'bg-blue-100 text-blue-700' :
                    member.role === 'MANAGER' ? 'bg-green-100 text-green-700' :
                    'bg-gray-100 text-gray-700'
                  }`}>
                    {member.role}
                  </span>
                </td>
                <td className="px-6 py-4 text-right">
                  {member.role !== 'OWNER' && (
                    <button onClick={() => handleRemove(member.id)} className="text-destructive hover:bg-destructive/10 p-2 rounded transition-colors">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
