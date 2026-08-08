'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Briefcase, ClipboardList, Users, Building2, CheckCircle, XCircle } from 'lucide-react';
import { supabase } from '@/lib/supabase/client';
import { useAuth } from '@/lib/auth/context';
import { StatCard } from '@/components/shared/stat-card';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import type { Job, Application } from '@/types/database';

export default function EmployerDashboard() {
  const { profile } = useAuth();
  const [stats, setStats] = useState({ jobs: 0, applications: 0, shortlisted: 0, candidates: 0 });
  const [myJobs, setMyJobs] = useState<Job[]>([]);
  const [recentApps, setRecentApps] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!profile) return;
    (async () => {
      const [jobsRes, appsRes, shortlistedRes, candidatesRes, myJobsRes, recentAppsRes] = await Promise.all([
        supabase.from('jobs').select('*', { count: 'exact', head: true }).eq('posted_by', profile.id),
        supabase.from('applications').select('*', { count: 'exact', head: true }).in('job_id', (await supabase.from('jobs').select('id').eq('posted_by', profile.id)).data?.map(j => j.id) ?? []),
        supabase.from('applications').select('*', { count: 'exact', head: true }).in('job_id', (await supabase.from('jobs').select('id').eq('posted_by', profile.id)).data?.map(j => j.id) ?? []).eq('status', 'SHORTLISTED'),
        supabase.from('profiles').select('*', { count: 'exact', head: true }).in('role', ['ALUMNI', 'STUDENT']),
        supabase.from('jobs').select('*, company:companies(*)').eq('posted_by', profile.id).order('created_at', { ascending: false }).limit(5),
        supabase.from('applications').select('*, job:jobs(*), applicant:profiles!applications_applicant_id_fkey(full_name, email, current_designation)').in('job_id', (await supabase.from('jobs').select('id').eq('posted_by', profile.id)).data?.map(j => j.id) ?? []).order('created_at', { ascending: false }).limit(5),
      ]);
      setStats({
        jobs: jobsRes.count ?? 0,
        applications: appsRes.count ?? 0,
        shortlisted: shortlistedRes.count ?? 0,
        candidates: candidatesRes.count ?? 0,
      });
      setMyJobs((myJobsRes.data ?? []) as Job[]);
      setRecentApps((recentAppsRes.data ?? []) as Application[]);
      setLoading(false);
    })();
  }, [profile]);

  if (loading) {
    return <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">{Array.from({ length: 4 }).map((_, i) => <div key={i} className="h-28 rounded-xl bg-slate-200/50 animate-pulse" />)}</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Employer Dashboard</h1>
          <p className="text-slate-500 mt-1">Manage your job postings and applicants</p>
        </div>
        <Link href="/dashboard/jobs"><Button className="gap-2"><Briefcase className="w-4 h-4" /> Post a Job</Button></Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Active Jobs" value={stats.jobs} icon={Briefcase} />
        <StatCard label="Total Applications" value={stats.applications} icon={ClipboardList} iconColor="bg-blue-500/10 text-blue-600" />
        <StatCard label="Shortlisted" value={stats.shortlisted} icon={CheckCircle} iconColor="bg-green-500/10 text-green-600" />
        <StatCard label="Available Candidates" value={stats.candidates} icon={Users} iconColor="bg-teal-500/10 text-teal-600" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="glass-card">
          <CardHeader><CardTitle className="text-base">My Job Postings</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {myJobs.length === 0 && <p className="text-sm text-slate-500">No jobs posted yet</p>}
            {myJobs.map((job) => (
              <Link key={job.id} href="/dashboard/jobs" className="flex items-center gap-3 p-3 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800/50">
                <div className="w-10 h-10 rounded-lg bg-sky-500/10 flex items-center justify-center shrink-0">
                  <Briefcase className="w-5 h-5 text-sky-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{job.title}</p>
                  <p className="text-xs text-slate-500">{job.location} • {job.type}</p>
                </div>
                <Badge variant={job.is_active ? 'default' : 'secondary'} className="text-xs">{job.is_active ? 'Active' : 'Closed'}</Badge>
              </Link>
            ))}
          </CardContent>
        </Card>

        <Card className="glass-card">
          <CardHeader><CardTitle className="text-base">Recent Applications</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {recentApps.length === 0 && <p className="text-sm text-slate-500">No applications received</p>}
            {recentApps.map((app) => (
              <div key={app.id} className="flex items-center gap-3 p-3 rounded-lg bg-slate-50 dark:bg-slate-800/50">
                <div className="w-10 h-10 rounded-lg bg-blue-500/10 flex items-center justify-center shrink-0">
                  <Users className="w-5 h-5 text-blue-600" />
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

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
        <Link href="/dashboard/jobs"><Button variant="outline" className="w-full gap-2"><Briefcase className="w-4 h-4" /> Post Jobs</Button></Link>
        <Link href="/dashboard/alumni-directory"><Button variant="outline" className="w-full gap-2"><Users className="w-4 h-4" /> Find Talent</Button></Link>
        <Link href="/dashboard/company"><Button variant="outline" className="w-full gap-2"><Building2 className="w-4 h-4" /> Company Profile</Button></Link>
      </div>
    </div>
  );
}
