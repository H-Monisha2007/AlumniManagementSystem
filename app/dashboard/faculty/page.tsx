'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Users, GraduationCap, CalendarDays, Award, Megaphone, ClipboardList } from 'lucide-react';
import { supabase } from '@/lib/supabase/client';
import { useAuth } from '@/lib/auth/context';
import { StatCard } from '@/components/shared/stat-card';
import { ChartCard } from '@/components/shared/chart-card';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import type { Announcement, Event } from '@/types/database';

export default function FacultyDashboard() {
  const { profile } = useAuth();
  const [stats, setStats] = useState({ alumni: 0, students: 0, events: 0, placements: 0 });
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [upcomingEvents, setUpcomingEvents] = useState<Event[]>([]);
  const [deptData, setDeptData] = useState<{ name: string; value: number }[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const [alumniRes, studentsRes, eventsRes, placementsRes, annRes, upcomingRes, profilesRes] = await Promise.all([
        supabase.from('profiles').select('*', { count: 'exact', head: true }).eq('role', 'ALUMNI'),
        supabase.from('profiles').select('*', { count: 'exact', head: true }).eq('role', 'STUDENT'),
        supabase.from('events').select('*', { count: 'exact', head: true }).gt('event_date', new Date().toISOString()),
        supabase.from('placements').select('*', { count: 'exact', head: true }),
        supabase.from('announcements').select('*, created_by_profile:profiles!announcements_created_by_fkey(full_name)').order('created_at', { ascending: false }).limit(5),
        supabase.from('events').select('*').gt('event_date', new Date().toISOString()).order('event_date', { ascending: true }).limit(3),
        supabase.from('profiles').select('department, role'),
      ]);
      setStats({
        alumni: alumniRes.count ?? 0,
        students: studentsRes.count ?? 0,
        events: eventsRes.count ?? 0,
        placements: placementsRes.count ?? 0,
      });
      setAnnouncements((annRes.data ?? []) as unknown as Announcement[]);
      setUpcomingEvents((upcomingRes.data ?? []) as Event[]);
      const deptMap = new Map<string, number>();
      (profilesRes.data ?? []).forEach((p: { department: string | null; role: string }) => {
        if (p.department && (p.role === 'ALUMNI' || p.role === 'STUDENT')) {
          deptMap.set(p.department, (deptMap.get(p.department) ?? 0) + 1);
        }
      });
      setDeptData(Array.from(deptMap.entries()).map(([name, value]) => ({ name, value })));
      setLoading(false);
    })();
  }, []);

  if (loading) {
    return <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">{Array.from({ length: 4 }).map((_, i) => <div key={i} className="h-28 rounded-xl bg-slate-200/50 animate-pulse" />)}</div>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Faculty Dashboard</h1>
        <p className="text-slate-500 mt-1">Department overview and student progress</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Department Alumni" value={stats.alumni} icon={GraduationCap} />
        <StatCard label="Students" value={stats.students} icon={Users} iconColor="bg-green-500/10 text-green-600" />
        <StatCard label="Upcoming Events" value={stats.events} icon={CalendarDays} iconColor="bg-teal-500/10 text-teal-600" />
        <StatCard label="Placements" value={stats.placements} icon={Award} iconColor="bg-amber-500/10 text-amber-600" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ChartCard title="Department Distribution" type="bar" data={deptData} xKey="name" yKeys={[{ key: 'value', label: 'Members' }]} />
        <Card className="glass-card">
          <CardHeader><CardTitle className="text-base">Recent Announcements</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {announcements.length === 0 && <p className="text-sm text-slate-500">No announcements</p>}
            {announcements.map((a) => (
              <div key={a.id} className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/50">
                <div className="flex items-center justify-between mb-1">
                  <p className="text-sm font-medium">{a.title}</p>
                  <Badge variant="outline" className="text-xs">{a.audience}</Badge>
                </div>
                <p className="text-xs text-slate-500 line-clamp-2">{a.body}</p>
              </div>
            ))}
            <Link href="/dashboard/announcements"><Button variant="outline" size="sm" className="w-full gap-2"><Megaphone className="w-4 h-4" /> Post Announcement</Button></Link>
          </CardContent>
        </Card>
      </div>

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
                <p className="text-xs text-slate-500">{new Date(event.event_date).toLocaleDateString()} • {event.location ?? 'TBD'}</p>
              </div>
              <Badge variant="outline" className="text-xs">{event.event_type}</Badge>
            </Link>
          ))}
        </CardContent>
      </Card>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <Link href="/dashboard/alumni-directory"><Button variant="outline" className="w-full gap-2"><GraduationCap className="w-4 h-4" /> Alumni</Button></Link>
        <Link href="/dashboard/students"><Button variant="outline" className="w-full gap-2"><Users className="w-4 h-4" /> Students</Button></Link>
        <Link href="/dashboard/events"><Button variant="outline" className="w-full gap-2"><CalendarDays className="w-4 h-4" /> Events</Button></Link>
        <Link href="/dashboard/placements"><Button variant="outline" className="w-full gap-2"><Award className="w-4 h-4" /> Placements</Button></Link>
      </div>
    </div>
  );
}
