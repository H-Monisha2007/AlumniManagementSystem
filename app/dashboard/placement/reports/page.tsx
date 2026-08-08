'use client';

import { useEffect, useState } from 'react';
import { Award, Briefcase, Users, Download } from 'lucide-react';
import { supabase } from '@/lib/supabase/client';
import { StatCard } from '@/components/shared/stat-card';
import { ChartCard } from '@/components/shared/chart-card';
import { Button } from '@/components/ui/button';

export default function PlacementReportsPage() {
  const [stats, setStats] = useState({ jobs: 0, students: 0, placements: 0, statusData: [] as { name: string; value: number }[] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const [jobsRes, studentsRes, placementsRes, appsRes] = await Promise.all([
        supabase.from('jobs').select('*', { count: 'exact', head: true }).eq('is_active', true),
        supabase.from('profiles').select('*', { count: 'exact', head: true }).eq('role', 'STUDENT'),
        supabase.from('placements').select('*', { count: 'exact', head: true }),
        supabase.from('applications').select('status'),
      ]);
      const statusMap = new Map<string, number>();
      (appsRes.data ?? []).forEach((a: { status: string }) => statusMap.set(a.status, (statusMap.get(a.status) ?? 0) + 1));
      setStats({
        jobs: jobsRes.count ?? 0,
        students: studentsRes.count ?? 0,
        placements: placementsRes.count ?? 0,
        statusData: Array.from(statusMap.entries()).map(([name, value]) => ({ name, value })),
      });
      setLoading(false);
    })();
  }, []);

  if (loading) return <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">{Array.from({ length: 3 }).map((_, i) => <div key={i} className="h-28 rounded-xl bg-slate-200/50 animate-pulse" />)}</div>;

  const exportCSV = () => {
    const rows = [['Metric', 'Value'], ['Active Jobs', stats.jobs], ['Students', stats.students], ['Placements', stats.placements]];
    const csv = rows.map(r => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = 'placement-report.csv'; a.click();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-bold">Placement Reports</h1><p className="text-slate-500 mt-1">Hiring statistics and placement tracking</p></div>
        <Button onClick={exportCSV} className="gap-2"><Download className="w-4 h-4" /> Export CSV</Button>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard label="Active Jobs" value={stats.jobs} icon={Briefcase} />
        <StatCard label="Students" value={stats.students} icon={Users} iconColor="bg-green-500/10 text-green-600" />
        <StatCard label="Placements" value={stats.placements} icon={Award} iconColor="bg-amber-500/10 text-amber-600" />
      </div>
      {stats.statusData.length > 0 && <ChartCard title="Application Status Distribution" type="pie" data={stats.statusData} pieDataKey="value" pieNameKey="name" />}
    </div>
  );
}
