'use client';

import { useEffect, useState, useCallback } from 'react';
import { Bell, Check, Trash2, Info, Calendar, Briefcase, Award } from 'lucide-react';
import { supabase } from '@/lib/supabase/client';
import { useAuth } from '@/lib/auth/context';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import type { Notification } from '@/types/database';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

const TYPE_ICONS: Record<string, typeof Info> = {
  INFO: Info,
  EVENT: Calendar,
  JOB: Briefcase,
  PLACEMENT: Award,
};

export default function NotificationsPage() {
  const { profile } = useAuth();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchNotifications = useCallback(async () => {
    if (!profile) return;
    setLoading(true);
    const { data } = await supabase.from('notifications').select('*').eq('user_id', profile.id).order('created_at', { ascending: false }).limit(50);
    setNotifications((data ?? []) as Notification[]);
    setLoading(false);
  }, [profile]);

  useEffect(() => { fetchNotifications(); }, [fetchNotifications]);

  const markRead = async (id: string) => {
    const { error } = await supabase.from('notifications').update({ read_at: new Date().toISOString() }).eq('id', id);
    if (error) { toast.error(error.message); } else { fetchNotifications(); }
  };

  const markAllRead = async () => {
    if (!profile) return;
    const { error } = await supabase.from('notifications').update({ read_at: new Date().toISOString() }).is('read_at', null).eq('user_id', profile.id);
    if (error) { toast.error(error.message); } else { toast.success('All marked as read'); fetchNotifications(); }
  };

  const deleteNotification = async (id: string) => {
    const { error } = await supabase.from('notifications').delete().eq('id', id);
    if (error) { toast.error(error.message); } else { fetchNotifications(); }
  };

  const unreadCount = notifications.filter(n => !n.read_at).length;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Notifications</h1>
          <p className="text-slate-500 mt-1">{unreadCount} unread notification{unreadCount !== 1 ? 's' : ''}</p>
        </div>
        {unreadCount > 0 && <Button variant="outline" size="sm" className="gap-2" onClick={markAllRead}><Check className="w-4 h-4" /> Mark all read</Button>}
      </div>

      {loading ? (
        <div className="space-y-3">{Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-20 rounded-xl" />)}</div>
      ) : notifications.length === 0 ? (
        <Card className="glass-card"><CardContent className="py-12 text-center text-slate-500">
          <Bell className="w-10 h-10 mx-auto mb-3 opacity-40" />
          No notifications yet
        </CardContent></Card>
      ) : (
        <div className="space-y-3">
          {notifications.map((n) => {
            const Icon = TYPE_ICONS[n.type] ?? Info;
            const isUnread = !n.read_at;
            return (
              <Card key={n.id} className={cn("glass-card hover:shadow-md transition-all", isUnread && "border-sky-300 dark:border-sky-700")}>
                <CardContent className="p-4 flex items-start gap-3">
                  <div className={cn("w-10 h-10 rounded-lg flex items-center justify-center shrink-0", isUnread ? "bg-sky-500/10 text-sky-600" : "bg-slate-100 dark:bg-slate-800 text-slate-400")}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="font-medium text-sm">{n.title}</p>
                      {isUnread && <span className="w-2 h-2 rounded-full bg-sky-500" />}
                    </div>
                    {n.body && <p className="text-sm text-slate-600 dark:text-slate-400 mt-0.5">{n.body}</p>}
                    <p className="text-xs text-slate-400 mt-1">{new Date(n.created_at).toLocaleString()}</p>
                  </div>
                  <div className="flex gap-1.5 shrink-0">
                    {isUnread && <Button size="icon" variant="ghost" className="h-8 w-8" onClick={() => markRead(n.id)}><Check className="w-4 h-4" /></Button>}
                    <Button size="icon" variant="ghost" className="h-8 w-8 text-slate-400 hover:text-red-500" onClick={() => deleteNotification(n.id)}><Trash2 className="w-4 h-4" /></Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
