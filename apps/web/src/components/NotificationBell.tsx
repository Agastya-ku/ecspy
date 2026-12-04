"use client";

import { useEffect, useState, useRef } from "react";
import { Bell, AlertCircle, Info, AlertTriangle, X, CheckCircle, Trash2, Archive, Loader2 } from "lucide-react";
import { formatDistanceToNow, isToday, isYesterday, isThisWeek } from "date-fns";
import { NotificationDrawer } from "./NotificationDrawer";
import Link from "next/link";

interface Notification {
  id: string;
  title: string;
  description: string;
  type: string;
  read_status: string;
  created_at: string;
  severity: 'Critical' | 'High' | 'Medium' | 'Low';
  marketplace?: string;
  ai_summary?: string;
  metadata?: any;
}

export function NotificationBell() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [selectedNotification, setSelectedNotification] = useState<Notification | null>(null);
  
  // Pagination / Infinite Scroll
  const [offset, setOffset] = useState(0);
  const [hasMore, setHasMore] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);

  // Initialize push notifications
  useEffect(() => {
    if ("Notification" in window && Notification.permission === "default") {
      Notification.requestPermission();
    }
  }, []);

  useEffect(() => {
    fetchNotifications(true);
    const interval = setInterval(() => fetchNotifications(true, true), 30000); // poll every 30s
    return () => clearInterval(interval);
  }, []);

  const fetchNotifications = async (reset = false, silent = false) => {
    if (!silent) setIsLoadingMore(true);
    try {
      const currentOffset = reset ? 0 : offset;
      const res = await fetch(`/api/alerts?limit=15&offset=${currentOffset}`);
      const data = await res.json();
      
      if (data.notifications) {
        if (reset) {
          setNotifications(data.notifications);
          setOffset(15);
          
          // Check for new notifications and trigger browser push
          const unread = data.notifications.filter((n: Notification) => n.read_status === 'UNREAD');
          setUnreadCount(unread.length);
          
          // Extremely basic push notification for demonstration (if a critical/new one arrived in silent poll)
          if (silent && "Notification" in window && Notification.permission === "granted" && unread.length > unreadCount) {
             const latest = unread[0];
             new Notification(latest.title, {
               body: latest.description,
               icon: '/favicon.ico'
             });
          }
        } else {
          setNotifications(prev => [...prev, ...data.notifications]);
          setOffset(prev => prev + 15);
        }
        setHasMore(data.notifications.length === 15);
      }
    } catch (e) {
      console.error(e);
    } finally {
      if (!silent) setIsLoadingMore(false);
    }
  };

  const handleScroll = () => {
    if (!listRef.current) return;
    const { scrollTop, scrollHeight, clientHeight } = listRef.current;
    if (scrollHeight - scrollTop <= clientHeight + 50 && hasMore && !isLoadingMore) {
      fetchNotifications();
    }
  };

  const markAllAsRead = async () => {
    const unreadIds = notifications.filter(n => n.read_status === 'UNREAD').map(n => n.id);
    if (unreadIds.length === 0) return;

    try {
      await fetch('/api/alerts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'mark_read', notificationIds: unreadIds })
      });
      setUnreadCount(0);
      setNotifications(prev => prev.map(n => ({ ...n, read_status: 'READ' })));
    } catch (e) {
      console.error(e);
    }
  };

  const markAsRead = async (id: string) => {
    try {
      await fetch('/api/alerts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'mark_read', notificationIds: [id] })
      });
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, read_status: 'READ' } : n));
      setUnreadCount(prev => Math.max(0, prev - 1));
    } catch (e) {
      console.error(e);
    }
  };

  const archiveNotification = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await fetch('/api/alerts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'archive', notificationIds: [id] })
      });
      setNotifications(prev => prev.filter(n => n.id !== id));
      // Recompute unread if it was unread
      const wasUnread = notifications.find(n => n.id === id)?.read_status === 'UNREAD';
      if (wasUnread) setUnreadCount(prev => Math.max(0, prev - 1));
    } catch (e) {
      console.error(e);
    }
  };

  const handleToggle = () => setIsOpen(!isOpen);

  const getIcon = (severity?: string) => {
    switch (severity?.toUpperCase()) {
      case 'CRITICAL':
        return <AlertCircle className="w-5 h-5 text-destructive mt-0.5 shrink-0" />;
      case 'HIGH':
        return <AlertTriangle className="w-5 h-5 text-orange-500 mt-0.5 shrink-0" />;
      case 'MEDIUM':
        return <Info className="w-5 h-5 text-blue-500 mt-0.5 shrink-0" />;
      default:
        return <Info className="w-5 h-5 text-muted-foreground mt-0.5 shrink-0" />;
    }
  };

  const grouped = {
    today: notifications.filter(n => isToday(new Date(n.created_at))),
    yesterday: notifications.filter(n => isYesterday(new Date(n.created_at))),
    thisWeek: notifications.filter(n => !isToday(new Date(n.created_at)) && !isYesterday(new Date(n.created_at)) && isThisWeek(new Date(n.created_at))),
    older: notifications.filter(n => !isThisWeek(new Date(n.created_at)))
  };

  const GroupList = ({ title, list }: { title: string, list: Notification[] }) => {
    if (list.length === 0) return null;
    return (
      <div className="mb-4 last:mb-0">
        <h4 className="px-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">{title}</h4>
        <div className="divide-y border-y">
          {list.map(notification => (
            <div 
              key={notification.id} 
              onClick={() => {
                if (notification.read_status === 'UNREAD') markAsRead(notification.id);
                setSelectedNotification(notification);
                setIsOpen(false);
              }}
              className={`p-3 flex gap-3 hover:bg-muted/30 transition-colors cursor-pointer group relative ${notification.read_status === 'UNREAD' ? 'bg-primary/5' : ''}`}
            >
              {getIcon(notification.severity)}
              <div className="flex-1 min-w-0 pr-6">
                <div className="flex items-center justify-between mb-0.5">
                  <p className={`text-sm text-foreground truncate pr-2 ${notification.read_status === 'UNREAD' ? 'font-semibold' : 'font-medium'}`}>{notification.title}</p>
                  <span className="text-[10px] text-muted-foreground whitespace-nowrap">
                    {formatDistanceToNow(new Date(notification.created_at), { addSuffix: true })}
                  </span>
                </div>
                <p className="text-xs text-muted-foreground line-clamp-2 mb-1">
                  {notification.description || notification.ai_summary}
                </p>
                {notification.marketplace && (
                  <span className="inline-flex items-center rounded-full bg-secondary px-2 py-0.5 text-[10px] font-medium text-secondary-foreground">
                    {notification.marketplace}
                  </span>
                )}
              </div>
              <div className="absolute right-2 top-2 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col gap-1">
                <button onClick={(e) => archiveNotification(notification.id, e)} className="p-1 hover:bg-muted rounded text-muted-foreground hover:text-foreground tooltip-trigger" title="Archive">
                  <Archive className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  return (
    <>
      <div className="relative z-40">
        <button 
          onClick={handleToggle}
          className="relative p-2 rounded-full hover:bg-muted transition-colors focus:outline-none"
        >
          <Bell className="w-5 h-5 text-muted-foreground" />
          {unreadCount > 0 && (
            <span className="absolute top-1 right-1.5 w-4 h-4 bg-destructive text-[10px] font-bold text-white flex items-center justify-center rounded-full">
              {unreadCount > 9 ? '9+' : unreadCount}
            </span>
          )}
        </button>

        {isOpen && (
          <div className="absolute right-0 mt-2 w-96 bg-background border rounded-lg shadow-xl overflow-hidden flex flex-col max-h-[85vh]">
            <div className="p-3 border-b flex items-center justify-between bg-muted/30">
              <h3 className="font-semibold text-sm">Notification Center</h3>
              <div className="flex items-center gap-3">
                {unreadCount > 0 && (
                  <button onClick={markAllAsRead} className="text-xs text-primary hover:underline flex items-center gap-1">
                    <CheckCircle className="w-3.5 h-3.5" /> Mark read
                  </button>
                )}
                <button onClick={() => setIsOpen(false)} className="text-muted-foreground hover:text-foreground">
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
            
            <div 
              className="flex-1 overflow-y-auto py-2" 
              ref={listRef} 
              onScroll={handleScroll}
            >
              {notifications.length === 0 ? (
                <div className="p-8 text-center flex flex-col items-center justify-center text-muted-foreground">
                  <Bell className="w-8 h-8 mb-3 opacity-20" />
                  <p className="text-sm font-medium">All caught up!</p>
                  <p className="text-xs mt-1">No new notifications right now.</p>
                </div>
              ) : (
                <>
                  <GroupList title="Today" list={grouped.today} />
                  <GroupList title="Yesterday" list={grouped.yesterday} />
                  <GroupList title="This Week" list={grouped.thisWeek} />
                  <GroupList title="Older" list={grouped.older} />
                  
                  {isLoadingMore && (
                    <div className="py-4 flex justify-center">
                      <Loader2 className="w-4 h-4 animate-spin text-muted-foreground" />
                    </div>
                  )}
                </>
              )}
            </div>

            <div className="p-2 border-t bg-muted/10 text-center">
              <Link href="/history/notifications" onClick={() => setIsOpen(false)} className="text-xs font-medium text-primary hover:underline">
                View All History
              </Link>
            </div>
          </div>
        )}
      </div>

      {selectedNotification && (
        <NotificationDrawer 
          notification={selectedNotification} 
          onClose={() => setSelectedNotification(null)} 
        />
      )}
    </>
  );
}
