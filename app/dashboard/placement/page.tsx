'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Briefcase, Users, Award, Building2, ClipboardList, CalendarDays } from 'lucide-react';
import { supabase } from '@/lib/supabase/client';
import { StatCard } from '@/components/shared/stat-card';
import { ChartCard } from '@/components/shared/chart-card';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import type { Application, Placement, Company } from '@/types/database';

export default function PlacementDashboard() {
  const [stats, setStats] = useState({ jobs: 0, students: 0, placements: 0, companies: 0 });
  const [recentApps, setRecentApps] = useState<Application[]>([]);
  const [recentPlacements, setRecentPlacements] = useState<Placement[]>([]);
  const [statusData, setStatusData] = useState<{ name: string; value: number }[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const [jobsRes, studentsRes, placementsRes, companiesRes, appsRes, placementRes] = await Promise.all([
        supabase.from('jobs').select('*', { count: 'exact', head: true }).eq('is_active', true),
        supabase.from('profiles').select('*', { count: 'exact', head: true }).eq('role', 'STUDENT'),
        supabase.from('placements').select('*', { count: 'exact', head: true }),
        supabase.from('companies').select('*', { count: 'exact', head: true }),
        supabase.from('applications').select('*, job:jobs(*), applicant:profiles!applications_applicant_id_fkey(full_name)').order('created_at', { ascending: false }).limit(5),
        supabase.from('placements').select('*, student:profiles!placements_student_id_fkey(full_name), company:companies(name)').order('created_at', { ascending: false }).limit(5),
      ]);
      setStats({
        jobs: jobsRes.count ?? 0,
        students: studentsRes.count ?? 0,
        placements: placementsRes.count ?? 0,
        companies: companiesRes.count ?? 0,
      });
      setRecentApps((appsRes.data ?? []) as Application[]);
      setRecentPlacements((placementRes.data ?? []) as Placement[]);
      const statusMap = new Map<string, number>();
      (appsRes.data ?? []).forEach((a: { status: string }) => {
        statusMap.set(a.status, (statusMap.get(a.status) ?? 0) + 1);
      });
      setStatusData(Array.from(statusMap.entries()).map(([name, value]) => ({ name, value })));
      setLoading(false);
    })();
  }, []);

  if (loading) {
    return <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">{Array.from({ length: 4 }).map((_, i) => <div key={i} className="h-28 rounded-xl bg-slate-200/50 animate-pulse" />)}</div>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Placement Officer Dashboard</h1>
        <p className="text-slate-500 mt-1">Campus drives, applications, and hiring statistics</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Active Jobs" value={stats.jobs} icon={Briefcase} />
        <StatCard label="Students" value={stats.students} icon={Users} iconColor="bg-green-500/10 text-green-600" />
        <StatCard label="Placements" value={stats.placements} icon={Award} iconColor="bg-amber-500/10 text-amber-600" />
        <StatCard label="Companies" value={stats.companies} icon={Building2} iconColor="bg-pink-500/10 text-pink-600" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ChartCard title="Application Status" type="pie" data={statusData} pieDataKey="value" pieNameKey="name" />
        <Card className="glass-card">
          <CardHeader><CardTitle className="text-base">Recent Applications</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {recentApps.length === 0 && <p className="text-sm text-slate-500">No applications</p>}
            {recentApps.map((app) => (
              <div key={app.id} className="flex items-center gap-3 p-3 rounded-lg bg-slate-50 dark:bg-slate-800/50">
                <div className="w-10 h-10 rounded-lg bg-blue-500/10 flex items-center justify-center shrink-0">
                  <ClipboardList className="w-5 h-5 text-blue-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{app.applicant?.full_name ?? 'Applicant'}</p>
                  <p className="text-xs text-slate-500 truncate">{app.job?.title ?? 'Job'}</p>
                </div>
                <Badge variant="outline" className="text-xs">{app.status}</Badge>
              </div>
            ))}
            <Link href="/dashboard/applications"><Button variant="outline" size="sm" className="w-full">View All Applications</Button></Link>
          </CardContent>
        </Card>
      </div>

      <Card className="glass-card">
        <CardHeader><CardTitle className="text-base">Recent Placements</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          {recentPlacements.length === 0 && <p className="text-sm text-slate-500">No placements recorded</p>}
          {recentPlacements.map((p) => (
            <div key={p.id} className="flex items-center gap-3 p-3 rounded-lg bg-slate-50 dark:bg-slate-800/50">
              <div className="w-10 h-10 rounded-lg bg-amber-500/10 flex items-center justify-center shrink-0">
                <Award className="w-5 h-5 text-amber-600" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">{p.student?.full_name ?? 'Student'}</p>
                <p className="text-xs text-slate-500">{p.job_title} at {p.company?.name ?? 'Company'}</p>
              </div>
              {p.package && <Badge variant="secondary" className="text-xs">${p.package}k</Badge>}
            </div>
          ))}
          <Link href="/dashboard/placements"><Button variant="outline" size="sm" className="w-full">Manage Placements</Button></Link>
        </CardContent>
      </Card>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <Link href="/dashboard/jobs"><Button variant="outline" className="w-full gap-2"><Briefcase className="w-4 h-4" /> Jobs</Button></Link>
        <Link href="/dashboard/students"><Button variant="outline" className="w-full gap-2"><Users className="w-4 h-4" /> Students</Button></Link>
        <Link href="/dashboard/companies"><Button variant="outline" className="w-full gap-2"><Building2 className="w-4 h-4" /> Companies</Button></Link>
        <Link href="/dashboard/events"><Button variant="outline" className="w-full gap-2"><CalendarDays className="w-4 h-4" /> Events</Button></Link>
      </div>
    </div>
  );
}
