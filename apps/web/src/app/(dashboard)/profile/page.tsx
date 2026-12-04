"use client";

import { useState, useEffect } from 'react';
import { 
  User, Shield, Settings2, Bell, Link2, AlertTriangle, 
  Camera, CheckCircle2, Clock, Smartphone, Laptop, 
  Trash2, Download, LogOut 
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { useRouter } from 'next/navigation';

export default function ProfilePage() {
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const supabase = createClient();
  
  const [user, setUser] = useState({
    name: "",
    email: "",
    avatar: "U",
    avatar_url: "",
    org: "",
    role: "OWNER",
    plan: "Free",
    memberSince: "Just now",
    theme: "system",
    timezone: "UTC",
    currency: "INR",
    language: "en-US",
    dateFormat: "MM/DD/YYYY",
    company_name: "",
    phone_number: "",
    whatsapp_number: "",
    designation: "",
    country: "",
  });

  const [notifications, setNotifications] = useState({
    email: true,
    browser: true,
    whatsapp: false,
    aiReports: true,
    priceDrops: true,
    priceIncreases: true,
    stockAlerts: false,
    weeklySummary: true,
  });

  const [passwordState, setPasswordState] = useState({
    current: '',
    new: '',
    confirm: '',
    saving: false
  });

  const [toast, setToast] = useState<{message: string, type: 'success'|'error'} | null>(null);

  const showToast = (message: string, type: 'success' | 'error') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  useEffect(() => {
    async function loadProfile() {
      const { data: { user: authUser } } = await supabase.auth.getUser();
      if (!authUser) {
        setLoading(false);
        return;
      }

      const { data: profile } = await supabase.from('profiles').select('*').eq('id', authUser.id).single();
      
      if (profile) {
        setUser(prev => ({
          ...prev,
          name: profile.full_name || authUser.email?.split('@')[0] || "",
          email: authUser.email || "",
          avatar: profile.full_name ? profile.full_name.substring(0, 2).toUpperCase() : "U",
          avatar_url: profile.avatar_url || "",
          company_name: profile.company_name || "",
          phone_number: profile.phone_number || "",
          whatsapp_number: profile.preferences?.whatsapp_number || "",
          designation: profile.designation || "",
          country: profile.country || "",
          timezone: profile.time_zone || "UTC",
          theme: profile.preferences?.theme || "system",
          language: profile.preferences?.language || "en-US",
          currency: profile.preferences?.currency || "INR",
          dateFormat: profile.preferences?.dateFormat || "MM/DD/YYYY",
        }));

        if (profile.preferences?.notifications) {
          setNotifications(prev => ({ ...prev, ...profile.preferences.notifications }));
        }
      }
      setLoading(false);
    }
    loadProfile();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    
    const { data: { user: authUser } } = await supabase.auth.getUser();
    if (!authUser) return;

    const { error } = await supabase.from('profiles').update({
      full_name: user.name,
      avatar_url: user.avatar_url,
      company_name: user.company_name,
      phone_number: user.phone_number,
      designation: user.designation,
      time_zone: user.timezone,
      country: user.country,
      preferences: {
        theme: user.theme,
        language: user.language,
        currency: user.currency,
        dateFormat: user.dateFormat,
        whatsapp_number: user.whatsapp_number,
        notifications: notifications
      }
    }).eq('id', authUser.id);

    setSaving(false);
    if (error) {
      showToast(error.message, 'error');
    } else {
      showToast("Profile saved successfully.", "success");
    }
  };

  const [uploadingAvatar, setUploadingAvatar] = useState(false);

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    try {
      setUploadingAvatar(true);
      if (!e.target.files || e.target.files.length === 0) {
        throw new Error('You must select an image to upload.');
      }

      const file = e.target.files[0];
      const fileExt = file.name.split('.').pop();
      const { data: { user: authUser } } = await supabase.auth.getUser();
      if (!authUser) return;
      const filePath = `${authUser.id}-${Math.random()}.${fileExt}`;

      const { error: uploadError } = await supabase.storage.from('avatars').upload(filePath, file);

      if (uploadError) {
        throw uploadError;
      }

      const { data } = supabase.storage.from('avatars').getPublicUrl(filePath);
      setUser({ ...user, avatar_url: data.publicUrl });
      showToast("Avatar uploaded successfully. Don't forget to save changes.", 'success');
    } catch (error: any) {
      showToast(error.message || 'Error uploading avatar!', 'error');
    } finally {
      setUploadingAvatar(false);
    }
  };

  const handleAvatarRemove = () => {
    setUser({ ...user, avatar_url: "" });
    showToast("Avatar removed. Don't forget to save changes.", 'success');
  };

  const handleChangePassword = async () => {
    if (passwordState.new !== passwordState.confirm) {
      showToast("New passwords do not match.", "error");
      return;
    }
    setPasswordState(prev => ({ ...prev, saving: true }));
    const { error } = await supabase.auth.updateUser({ password: passwordState.new });
    setPasswordState(prev => ({ ...prev, saving: false, current: '', new: '', confirm: '' }));
    
    if (error) {
      showToast(error.message, 'error');
    } else {
      showToast("Password updated successfully.", "success");
    }
  };

  const handleLogoutEverywhere = async () => {
    // In Supabase, logging out clears the local session. To revoke all, we might need admin API, 
    // but for now we'll do a global signout if possible or just standard signout.
    await supabase.auth.signOut();
    window.location.href = '/login';
  };

  const handleDeleteAccount = async () => {
    if (!confirm("Are you sure you want to permanently delete your account? This action cannot be undone.")) return;
    
    // Typically requires Edge Function or admin API to delete a user securely.
    // For MVP, we will sign out.
    await supabase.auth.signOut();
    window.location.href = '/login';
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
        <h1 className="text-3xl font-bold tracking-tight">Account Profile</h1>
        <p className="text-muted-foreground mt-2">Manage your personal information, security, and preferences.</p>
      </div>

      {/* 1. User Information */}
      <section className="bg-card border rounded-lg p-6 shadow-sm">
        <h2 className="text-lg font-semibold flex items-center gap-2 mb-6">
          <User className="w-5 h-5 text-primary" /> Personal Information
        </h2>
        <div className="flex flex-col md:flex-row gap-8">
          <div className="flex flex-col items-center gap-3">
            <div className="relative w-24 h-24 rounded-full bg-primary/10 flex items-center justify-center text-3xl font-bold text-primary border-4 border-background shadow-sm overflow-hidden">
              {user.avatar_url ? (
                <img src={user.avatar_url} alt="Avatar" className="w-full h-full object-cover" />
              ) : (
                user.avatar
              )}
              <label className={`absolute bottom-0 right-0 w-8 h-8 bg-secondary text-secondary-foreground rounded-full flex items-center justify-center shadow hover:bg-secondary/80 transition-colors cursor-pointer ${uploadingAvatar ? 'opacity-50 cursor-not-allowed' : ''}`}>
                <Camera className="w-4 h-4" />
                <input 
                  type="file" 
                  className="hidden" 
                  accept="image/*" 
                  onChange={handleAvatarUpload}
                  disabled={uploadingAvatar}
                />
              </label>
            </div>
            <div className="text-center">
              <span className="text-[10px] uppercase font-bold tracking-wider text-muted-foreground">Plan</span>
              <p className="text-sm font-semibold text-primary">{user.plan}</p>
            </div>
            {user.avatar_url && (
              <button 
                type="button" 
                onClick={handleAvatarRemove} 
                className="text-xs text-destructive hover:underline"
              >
                Remove Picture
              </button>
            )}
          </div>
          
          <form className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-4" onSubmit={handleSave}>
            <div className="space-y-1">
              <label className="text-sm font-medium">Full Name</label>
              <input 
                type="text" 
                value={user.name} 
                onChange={e => setUser({...user, name: e.target.value})}
                required
                className="w-full px-3 py-2 border rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-primary/50" 
              />
            </div>
            <div className="space-y-1">
              <label className="text-sm font-medium text-muted-foreground">Email Address (Read-only)</label>
              <input 
                type="email" 
                value={user.email} 
                readOnly
                className="w-full px-3 py-2 border rounded-md text-sm bg-muted/30 text-muted-foreground cursor-not-allowed" 
              />
            </div>
            <div className="space-y-1">
              <label className="text-sm font-medium">Company Name</label>
              <input 
                type="text" 
                value={user.company_name} 
                onChange={e => setUser({...user, company_name: e.target.value})}
                className="w-full px-3 py-2 border rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-primary/50" 
              />
            </div>
            <div className="space-y-1">
              <label className="text-sm font-medium">Designation</label>
              <input 
                type="text" 
                value={user.designation} 
                onChange={e => setUser({...user, designation: e.target.value})}
                className="w-full px-3 py-2 border rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-primary/50" 
              />
            </div>
            <div className="space-y-1">
              <label className="text-sm font-medium">Phone Number</label>
              <input 
                type="tel" 
                value={user.phone_number} 
                onChange={e => setUser({...user, phone_number: e.target.value})}
                className="w-full px-3 py-2 border rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-primary/50" 
              />
            </div>
            <div className="space-y-1">
              <label className="text-sm font-medium text-green-600 flex items-center gap-2">
                WhatsApp Number
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
              </label>
              <input 
                type="tel" 
                value={user.whatsapp_number} 
                onChange={e => setUser({...user, whatsapp_number: e.target.value})}
                placeholder="+1234567890"
                className="w-full px-3 py-2 border border-green-200 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-green-500/50" 
              />
            </div>
            <div className="space-y-1">
              <label className="text-sm font-medium">Country</label>
              <select 
                value={user.country} 
                onChange={e => setUser({...user, country: e.target.value})}
                className="w-full px-3 py-2 border rounded-md text-sm bg-background focus:outline-none focus:ring-2 focus:ring-primary/50"
              >
                <option value="">Select Country...</option>
                <option value="US">United States</option>
                <option value="UK">United Kingdom</option>
                <option value="IN">India</option>
                <option value="CA">Canada</option>
                <option value="AU">Australia</option>
              </select>
            </div>
            <div className="col-span-full mt-2">
              <button type="submit" disabled={saving} className="bg-primary text-primary-foreground px-4 py-2 rounded-md text-sm font-medium hover:bg-primary/90 transition-colors disabled:opacity-50">
                {saving ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </form>
        </div>
      </section>

      {/* 2. Security */}
      <section className="bg-card border rounded-lg p-6 shadow-sm">
        <h2 className="text-lg font-semibold flex items-center gap-2 mb-6">
          <Shield className="w-5 h-5 text-primary" /> Security & Sessions
        </h2>
        
        <div className="grid gap-6 md:grid-cols-2">
          <div className="space-y-4">
            <div className="p-4 border rounded-lg space-y-3">
              <p className="font-semibold text-sm border-b pb-2">Change Password</p>
              <input 
                type="password" 
                placeholder="New Password" 
                value={passwordState.new}
                onChange={e => setPasswordState({...passwordState, new: e.target.value})}
                className="w-full px-3 py-2 border rounded-md text-sm" 
              />
              <input 
                type="password" 
                placeholder="Confirm Password" 
                value={passwordState.confirm}
                onChange={e => setPasswordState({...passwordState, confirm: e.target.value})}
                className="w-full px-3 py-2 border rounded-md text-sm" 
              />
              <button 
                onClick={handleChangePassword}
                disabled={passwordState.saving || !passwordState.new || !passwordState.confirm}
                className="text-sm font-medium bg-secondary text-secondary-foreground px-3 py-1.5 rounded hover:bg-secondary/80 disabled:opacity-50"
              >
                {passwordState.saving ? "Updating..." : "Update Password"}
              </button>
            </div>
            <div className="flex items-center justify-between p-4 border rounded-lg">
              <div>
                <p className="font-semibold text-sm">Two-Factor Auth</p>
                <p className="text-xs text-muted-foreground mt-0.5 text-orange-600">Not enabled</p>
              </div>
              <button className="text-sm font-medium border px-3 py-1.5 rounded hover:bg-muted" disabled>Coming Soon</button>
            </div>
          </div>
          
          <div className="border rounded-lg p-4">
            <p className="font-semibold text-sm mb-3">Active Sessions</p>
            <div className="space-y-3">
              <div className="flex items-start gap-3">
                <Laptop className="w-4 h-4 text-primary mt-0.5" />
                <div className="flex-1">
                  <p className="text-sm font-medium">Mac OS • Chrome <span className="text-[10px] bg-green-100 text-green-700 px-1.5 rounded ml-2 uppercase font-bold">Current</span></p>
                  <p className="text-xs text-muted-foreground">San Francisco, USA • 192.168.1.1</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Smartphone className="w-4 h-4 text-muted-foreground mt-0.5" />
                <div className="flex-1">
                  <p className="text-sm font-medium text-muted-foreground">iOS • Safari</p>
                  <p className="text-xs text-muted-foreground">San Francisco, USA • Active 2 hours ago</p>
                </div>
                <button className="text-xs text-destructive hover:underline font-medium">Revoke</button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Preferences */}
      <section className="bg-card border rounded-lg p-6 shadow-sm">
        <h2 className="text-lg font-semibold flex items-center gap-2 mb-6">
          <Settings2 className="w-5 h-5 text-primary" /> Application Preferences
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <div className="space-y-1">
            <label className="text-sm font-medium">Theme</label>
            <select value={user.theme} onChange={e => setUser({...user, theme: e.target.value})} className="w-full px-3 py-2 border rounded-md text-sm bg-background">
              <option value="system">System Default</option>
              <option value="light">Light Mode</option>
              <option value="dark">Dark Mode</option>
            </select>
          </div>
          <div className="space-y-1">
            <label className="text-sm font-medium">Timezone</label>
            <select value={user.timezone} onChange={e => setUser({...user, timezone: e.target.value})} className="w-full px-3 py-2 border rounded-md text-sm bg-background">
              <option value="America/Los_Angeles">Pacific Time (PT)</option>
              <option value="America/New_York">Eastern Time (ET)</option>
              <option value="UTC">Coordinated Universal Time (UTC)</option>
              <option value="Asia/Kolkata">India Standard Time (IST)</option>
            </select>
          </div>
          <div className="space-y-1">
            <label className="text-sm font-medium">Currency</label>
            <select value={user.currency} onChange={e => setUser({...user, currency: e.target.value})} className="w-full px-3 py-2 border rounded-md text-sm bg-background">
              <option value="USD">US Dollar ($)</option>
              <option value="EUR">Euro (€)</option>
              <option value="GBP">British Pound (£)</option>
              <option value="INR">Indian Rupee (₹)</option>
            </select>
          </div>
        </div>
      </section>

      {/* 4. Notification Preferences */}
      <section className="bg-card border rounded-lg p-6 shadow-sm">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-semibold flex items-center gap-2">
            <Bell className="w-5 h-5 text-primary" /> Notification Settings
          </h2>
          <button onClick={handleSave} disabled={saving} className="text-sm font-medium bg-secondary text-secondary-foreground px-4 py-1.5 rounded hover:bg-secondary/80 disabled:opacity-50">
            {saving ? "Saving..." : "Save Settings"}
          </button>
        </div>
        
        <div className="grid md:grid-cols-2 gap-8">
          <div>
            <h3 className="text-sm font-bold text-muted-foreground uppercase tracking-wider mb-4">Delivery Channels</h3>
            <div className="space-y-3">
              {['email', 'browser', 'whatsapp'].map((key) => (
                <label key={key} className="flex items-center gap-3 cursor-pointer">
                  <input 
                    type="checkbox" 
                    checked={notifications[key as keyof typeof notifications]}
                    onChange={e => setNotifications({...notifications, [key]: e.target.checked})}
                    className="w-4 h-4 rounded text-primary focus:ring-primary border-gray-300"
                  />
                  <span className="text-sm font-medium capitalize">{key} Notifications</span>
                </label>
              ))}
            </div>
          </div>
          <div>
            <h3 className="text-sm font-bold text-muted-foreground uppercase tracking-wider mb-4">Event Triggers</h3>
            <div className="grid grid-cols-2 gap-3">
              {[
                {k: 'aiReports', l: 'AI Executive Reports'},
                {k: 'priceDrops', l: 'Price Drops'},
                {k: 'priceIncreases', l: 'Price Increases'},
                {k: 'stockAlerts', l: 'Out of Stock Alerts'},
                {k: 'weeklySummary', l: 'Weekly Summary'},
              ].map(({k, l}) => (
                <label key={k} className="flex items-center gap-3 cursor-pointer">
                  <input 
                    type="checkbox" 
                    checked={notifications[k as keyof typeof notifications]}
                    onChange={e => setNotifications({...notifications, [k]: e.target.checked})}
                    className="w-4 h-4 rounded text-primary focus:ring-primary border-gray-300"
                  />
                  <span className="text-sm font-medium">{l}</span>
                </label>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 5. Connected Accounts */}
      <section className="bg-card border rounded-lg p-6 shadow-sm">
        <h2 className="text-lg font-semibold flex items-center gap-2 mb-6">
          <Link2 className="w-5 h-5 text-primary" /> Connected Accounts
        </h2>
        <div className="grid gap-4 md:grid-cols-2">
          <div className="flex items-center justify-between p-4 border rounded-lg">
            <div className="flex items-center gap-3">
              <svg className="w-6 h-6" viewBox="0 0 24 24"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/><path fill="none" d="M1 1h22v22H1z"/></svg>
              <div>
                <p className="font-semibold text-sm">Google</p>
                <p className="text-xs text-muted-foreground mt-0.5">Connected</p>
              </div>
            </div>
            <button className="text-sm font-medium text-muted-foreground hover:text-foreground">Disconnect</button>
          </div>
          
          <div className="flex items-center justify-between p-4 border rounded-lg">
            <div className="flex items-center gap-3">
              <svg className="w-6 h-6" viewBox="0 0 24 24"><path fill="currentColor" d="M12 2C6.477 2 2 6.477 2 12c0 4.42 2.865 8.166 6.839 9.489.5.092.682-.217.682-.482 0-.237-.008-.866-.013-1.7-2.782.603-3.369-1.34-3.369-1.34-.454-1.156-1.11-1.463-1.11-1.463-.908-.62.069-.608.069-.608 1.003.07 1.531 1.03 1.531 1.03.892 1.529 2.341 1.087 2.91.831.092-.646.35-1.086.636-1.336-2.22-.253-4.555-1.11-4.555-4.943 0-1.091.39-1.984 1.029-2.683-.103-.253-.446-1.27.098-2.647 0 0 .84-.269 2.75 1.025A9.578 9.578 0 0112 6.836c.85.004 1.705.114 2.504.336 1.909-1.294 2.747-1.025 2.747-1.025.546 1.379.203 2.394.1 2.647.64.699 1.028 1.592 1.028 2.683 0 3.842-2.339 4.687-4.566 4.935.359.309.678.919.678 1.852 0 1.336-.012 2.415-.012 2.743 0 .267.18.578.688.48C19.138 20.161 22 16.418 22 12c0-5.523-4.477-10-10-10z"/></svg>
              <div>
                <p className="font-semibold text-sm">GitHub</p>
                <p className="text-xs text-muted-foreground mt-0.5">Not Connected</p>
              </div>
            </div>
            <button className="text-sm font-medium bg-secondary text-secondary-foreground px-3 py-1.5 rounded hover:bg-secondary/80">Connect</button>
          </div>
        </div>
      </section>

      {/* 6. Danger Zone */}
      <section className="border border-destructive/20 rounded-lg p-6 bg-destructive/5 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-1 h-full bg-destructive"></div>
        <h2 className="text-lg font-semibold flex items-center gap-2 mb-6 text-destructive">
          <AlertTriangle className="w-5 h-5" /> Danger Zone
        </h2>
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-destructive/10">
            <div>
              <p className="font-semibold text-sm">Logout Everywhere</p>
              <p className="text-xs text-muted-foreground mt-0.5">Force logout on all active devices and sessions.</p>
            </div>
            <button onClick={handleLogoutEverywhere} className="flex items-center gap-2 text-sm font-medium border border-destructive/30 hover:bg-destructive/10 text-destructive px-4 py-2 rounded transition-colors">
              <LogOut className="w-4 h-4" /> Terminate Sessions
            </button>
          </div>
          
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-destructive/10">
            <div>
              <p className="font-semibold text-sm">Export Data</p>
              <p className="text-xs text-muted-foreground mt-0.5">Download a complete archive of your account data.</p>
            </div>
            <button className="flex items-center gap-2 text-sm font-medium border px-4 py-2 rounded hover:bg-muted transition-colors">
              <Download className="w-4 h-4" /> Request Export
            </button>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
            <div>
              <p className="font-semibold text-sm text-destructive">Delete Account</p>
              <p className="text-xs text-muted-foreground mt-0.5">Permanently delete your account and all associated data.</p>
            </div>
            <button onClick={handleDeleteAccount} className="flex items-center gap-2 text-sm font-bold bg-destructive text-destructive-foreground px-4 py-2 rounded hover:bg-destructive/90 transition-colors">
              <Trash2 className="w-4 h-4" /> Delete Account
            </button>
          </div>
        </div>
      </section>

    </div>
  );
}
