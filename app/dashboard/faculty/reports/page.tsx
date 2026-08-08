'use client';

import { useEffect, useState } from 'react';
import { Award, Users, Download } from 'lucide-react';
import { supabase } from '@/lib/supabase/client';
import { StatCard } from '@/components/shared/stat-card';
import { ChartCard } from '@/components/shared/chart-card';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

export default function FacultyReportsPage() {
  const [stats, setStats] = useState({ alumni: 0, students: 0, placements: 0, deptData: [] as { name: string; value: number }[] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const [alumniRes, studentsRes, placementsRes, profilesRes] = await Promise.all([
        supabase.from('profiles').select('*', { count: 'exact', head: true }).eq('role', 'ALUMNI'),
        supabase.from('profiles').select('*', { count: 'exact', head: true }).eq('role', 'STUDENT'),
        supabase.from('placements').select('*', { count: 'exact', head: true }),
        supabase.from('profiles').select('department, role'),
      ]);
      const deptMap = new Map<string, number>();
      (profilesRes.data ?? []).forEach((p: { department: string | null; role: string }) => {
        if (p.department && (p.role === 'ALUMNI' || p.role === 'STUDENT')) deptMap.set(p.department, (deptMap.get(p.department) ?? 0) + 1);
      });
      setStats({
        alumni: alumniRes.count ?? 0,
        students: studentsRes.count ?? 0,
        placements: placementsRes.count ?? 0,
        deptData: Array.from(deptMap.entries()).map(([name, value]) => ({ name, value })),
      });
      setLoading(false);
    })();
  }, []);

  if (loading) return <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">{Array.from({ length: 3 }).map((_, i) => <div key={i} className="h-28 rounded-xl bg-slate-200/50 animate-pulse" />)}</div>;

  return (
    <div className="space-y-6">
      <div><h1 className="text-2xl font-bold">Department Reports</h1><p className="text-slate-500 mt-1">Student and alumni analytics</p></div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard label="Alumni" value={stats.alumni} icon={Users} />
        <StatCard label="Students" value={stats.students} icon={Users} iconColor="bg-green-500/10 text-green-600" />
        <StatCard label="Placements" value={stats.placements} icon={Award} iconColor="bg-amber-500/10 text-amber-600" />
      </div>
      <ChartCard title="Department Distribution" type="bar" data={stats.deptData} xKey="name" yKeys={[{ key: 'value', label: 'Members' }]} />
    </div>
  );
}
