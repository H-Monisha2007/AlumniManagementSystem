'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Briefcase, CalendarDays, HeartHandshake, Users, ClipboardList, Star, GraduationCap } from 'lucide-react';
import { supabase } from '@/lib/supabase/client';
import { useAuth } from '@/lib/auth/context';
import { StatCard } from '@/components/shared/stat-card';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import type { Event, Application, MentorshipSession } from '@/types/database';

export default function StudentDashboard() {
  const { profile } = useAuth();
  const [stats, setStats] = useState({ events: 0, applications: 0, mentorship: 0, bookmarks: 0 });
  const [upcomingEvents, setUpcomingEvents] = useState<Event[]>([]);
  const [sessions, setSessions] = useState<MentorshipSession[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!profile) return;
    (async () => {
      const [eventsRes, appsRes, mentorRes, bookmarkRes, upcomingRes, sessionsRes] = await Promise.all([
        supabase.from('events').select('*', { count: 'exact', head: true }).gt('event_date', new Date().toISOString()),
        supabase.from('applications').select('*', { count: 'exact', head: true }).eq('applicant_id', profile.id),
        supabase.from('mentorship_sessions').select('*', { count: 'exact', head: true }).eq('student_id', profile.id),
        supabase.from('bookmarks').select('*', { count: 'exact', head: true }).eq('user_id', profile.id),
        supabase.from('events').select('*').gt('event_date', new Date().toISOString()).order('event_date', { ascending: true }).limit(3),
        supabase.from('mentorship_sessions').select('*, mentor:profiles!mentorship_sessions_mentor_id_fkey(*)').eq('student_id', profile.id).order('created_at', { ascending: false }).limit(3),
      ]);
      setStats({
        events: eventsRes.count ?? 0,
        applications: appsRes.count ?? 0,
        mentorship: mentorRes.count ?? 0,
        bookmarks: bookmarkRes.count ?? 0,
      });
      setUpcomingEvents((upcomingRes.data ?? []) as Event[]);
      setSessions((sessionsRes.data ?? []) as MentorshipSession[]);
      setLoading(false);
    })();
  }, [profile]);

  if (loading) {
    return <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">{Array.from({ length: 4 }).map((_, i) => <div key={i} className="h-28 rounded-xl bg-slate-200/50 animate-pulse" />)}</div>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Welcome, {profile?.full_name?.split(' ')[0]}!</h1>
        <p className="text-slate-500 mt-1">Explore opportunities and connect with alumni</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Upcoming Events" value={stats.events} icon={CalendarDays} />
        <StatCard label="Applications" value={stats.applications} icon={ClipboardList} iconColor="bg-blue-500/10 text-blue-600" />
        <StatCard label="Mentorship Sessions" value={stats.mentorship} icon={HeartHandshake} iconColor="bg-purple-500/10 text-purple-600" />
        <StatCard label="Saved Items" value={stats.bookmarks} icon={Star} iconColor="bg-amber-500/10 text-amber-600" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="glass-card">
          <CardHeader><CardTitle className="text-base">Upcoming Events</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {upcomingEvents.length === 0 && <p className="text-sm text-slate-500">No upcoming events</p>}
            {upcomingEvents.map((event) => (
              <Link key={event.id} href="/dashboard/events" className="flex items-center gap-3 p-3 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800/50">
                <div className="w-10 h-10 rounded-lg bg-sky-500/10 flex items-center justify-center shrink-0">
                  <CalendarDays className="w-5 h-5 text-sky-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{event.title}</p>
                  <p className="text-xs text-slate-500">{new Date(event.event_date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })} • {event.location ?? 'TBD'}</p>
                </div>
                <Badge variant="outline" className="text-xs">{event.event_type}</Badge>
              </Link>
            ))}
          </CardContent>
        </Card>

        <Card className="glass-card">
          <CardHeader><CardTitle className="text-base">Mentorship Sessions</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {sessions.length === 0 && <p className="text-sm text-slate-500">No sessions booked yet</p>}
            {sessions.map((s) => (
              <div key={s.id} className="flex items-center gap-3 p-3 rounded-lg bg-slate-50 dark:bg-slate-800/50">
                <div className="w-10 h-10 rounded-lg bg-purple-500/10 flex items-center justify-center shrink-0">
                  <HeartHandshake className="w-5 h-5 text-purple-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{s.topic}</p>
                  <p className="text-xs text-slate-500">with {s.mentor?.full_name} • {new Date(s.scheduled_at).toLocaleDateString()}</p>
                </div>
                <Badge variant="outline" className="text-xs">{s.status}</Badge>
              </div>
            ))}
            <Link href="/dashboard/mentorship"><Button variant="outline" size="sm" className="w-full">Book a Session</Button></Link>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <Link href="/dashboard/alumni-directory"><Button variant="outline" className="w-full gap-2"><GraduationCap className="w-4 h-4" /> Find Alumni</Button></Link>
        <Link href="/dashboard/jobs"><Button variant="outline" className="w-full gap-2"><Briefcase className="w-4 h-4" /> Jobs</Button></Link>
        <Link href="/dashboard/mentorship"><Button variant="outline" className="w-full gap-2"><HeartHandshake className="w-4 h-4" /> Mentorship</Button></Link>
        <Link href="/dashboard/bookmarks"><Button variant="outline" className="w-full gap-2"><Star className="w-4 h-4" /> Bookmarks</Button></Link>
      </div>
    </div>
  );
}
