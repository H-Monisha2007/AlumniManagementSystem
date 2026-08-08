'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Briefcase, CalendarDays, MessageSquare, HandCoins, ClipboardList, HeartHandshake, Users, Award } from 'lucide-react';
import { supabase } from '@/lib/supabase/client';
import { useAuth } from '@/lib/auth/context';
import { StatCard } from '@/components/shared/stat-card';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import type { Event, Application, MentorshipSession, Donation } from '@/types/database';

export default function AlumniDashboard() {
  const { profile } = useAuth();
  const [stats, setStats] = useState({ events: 0, applications: 0, mentorship: 0, donations: 0, connections: 0 });
  const [upcomingEvents, setUpcomingEvents] = useState<Event[]>([]);
  const [recentApps, setRecentApps] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!profile) return;
    (async () => {
      const [eventsRes, appsRes, mentorRes, donationsRes, connRes, upcomingRes, appsRecentRes] = await Promise.all([
        supabase.from('events').select('*', { count: 'exact', head: true }).gt('event_date', new Date().toISOString()),
        supabase.from('applications').select('*', { count: 'exact', head: true }).eq('applicant_id', profile.id),
        supabase.from('mentorship_sessions').select('*', { count: 'exact', head: true }).eq('mentor_id', profile.id),
        supabase.from('donations').select('*', { count: 'exact', head: true }).eq('donor_id', profile.id),
        supabase.from('connections').select('*', { count: 'exact', head: true }).or(`requester_id.eq.${profile.id},receiver_id.eq.${profile.id}`),
        supabase.from('events').select('*').gt('event_date', new Date().toISOString()).order('event_date', { ascending: true }).limit(3),
        supabase.from('applications').select('*, job:jobs(*)').eq('applicant_id', profile.id).order('created_at', { ascending: false }).limit(5),
      ]);
      setStats({
        events: eventsRes.count ?? 0,
        applications: appsRes.count ?? 0,
        mentorship: mentorRes.count ?? 0,
        donations: donationsRes.count ?? 0,
        connections: connRes.count ?? 0,
      });
      setUpcomingEvents((upcomingRes.data ?? []) as Event[]);
      setRecentApps((appsRecentRes.data ?? []) as Application[]);
      setLoading(false);
    })();
  }, [profile]);

  if (loading) {
    return <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">{Array.from({ length: 5 }).map((_, i) => <div key={i} className="h-28 rounded-xl bg-slate-200/50 animate-pulse" />)}</div>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Welcome back, {profile?.full_name?.split(' ')[0]}!</h1>
        <p className="text-slate-500 mt-1">Your alumni network overview</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <StatCard label="Upcoming Events" value={stats.events} icon={CalendarDays} />
        <StatCard label="Job Applications" value={stats.applications} icon={ClipboardList} iconColor="bg-blue-500/10 text-blue-600" />
        <StatCard label="Mentorship Sessions" value={stats.mentorship} icon={HeartHandshake} iconColor="bg-purple-500/10 text-purple-600" />
        <StatCard label="Connections" value={stats.connections} icon={Users} iconColor="bg-teal-500/10 text-teal-600" />
        <StatCard label="Donations Made" value={stats.donations} icon={HandCoins} iconColor="bg-emerald-500/10 text-emerald-600" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="glass-card">
          <CardHeader><CardTitle className="text-base">Upcoming Events</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {upcomingEvents.length === 0 && <p className="text-sm text-slate-500">No upcoming events</p>}
            {upcomingEvents.map((event) => (
              <Link key={event.id} href="/dashboard/events" className="flex items-center gap-3 p-3 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                <div className="w-10 h-10 rounded-lg bg-sky-500/10 flex items-center justify-center shrink-0">
                  <CalendarDays className="w-5 h-5 text-sky-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{event.title}</p>
                  <p className="text-xs text-slate-500">{new Date(event.event_date).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })} • {event.location ?? 'TBD'}</p>
                </div>
                <Badge variant="outline" className="text-xs">{event.event_type}</Badge>
              </Link>
            ))}
          </CardContent>
        </Card>

        <Card className="glass-card">
          <CardHeader><CardTitle className="text-base">Recent Applications</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {recentApps.length === 0 && <p className="text-sm text-slate-500">No applications yet</p>}
            {recentApps.map((app) => (
              <div key={app.id} className="flex items-center gap-3 p-3 rounded-lg bg-slate-50 dark:bg-slate-800/50">
                <div className="w-10 h-10 rounded-lg bg-blue-500/10 flex items-center justify-center shrink-0">
                  <Briefcase className="w-5 h-5 text-blue-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{app.job?.title ?? 'Job'}</p>
                  <p className="text-xs text-slate-500">{new Date(app.created_at).toLocaleDateString()}</p>
                </div>
                <Badge variant={app.status === 'ACCEPTED' ? 'default' : app.status === 'REJECTED' ? 'destructive' : 'secondary'} className="text-xs">{app.status}</Badge>
              </div>
            ))}
            <Link href="/dashboard/applications"><Button variant="outline" size="sm" className="w-full">View All Applications</Button></Link>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <Link href="/dashboard/alumni-directory"><Button variant="outline" className="w-full gap-2"><Users className="w-4 h-4" /> Directory</Button></Link>
        <Link href="/dashboard/jobs"><Button variant="outline" className="w-full gap-2"><Briefcase className="w-4 h-4" /> Jobs</Button></Link>
        <Link href="/dashboard/mentorship"><Button variant="outline" className="w-full gap-2"><HeartHandshake className="w-4 h-4" /> Mentorship</Button></Link>
        <Link href="/dashboard/messages"><Button variant="outline" className="w-full gap-2"><MessageSquare className="w-4 h-4" /> Messages</Button></Link>
      </div>
    </div>
  );
}
