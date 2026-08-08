'use client';

import { useDashboardStats } from '@/hooks/use-dashboard-stats';
import { StatCard } from '@/components/shared/stat-card';
import { ChartCard } from '@/components/shared/chart-card';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Download, Users, GraduationCap, Briefcase, Award, HandCoins } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

export default function SuperAdminReportsPage() {
  const { stats, loading } = useDashboardStats();

  if (loading || !stats) {
    return <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">{Array.from({ length: 6 }).map((_, i) => <div key={i} className="h-28 rounded-xl bg-slate-200/50 animate-pulse" />)}</div>;
  }

  const exportCSV = () => {
    const rows = [
      ['Metric', 'Value'],
      ['Total Users', stats.totalUsers],
      ['Alumni', stats.totalAlumni],
      ['Students', stats.totalStudents],
      ['Faculty', stats.totalFaculty],
      ['Employers', stats.totalEmployers],
      ['Jobs', stats.totalJobs],
      ['Events', stats.totalEvents],
      ['Applications', stats.totalApplications],
      ['Placements', stats.totalPlacements],
      ['Donations Amount', stats.totalDonationAmount],
      ['Pending Approvals', stats.pendingApprovals],
    ];
    const csv = rows.map(r => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = 'system-report.csv'; a.click();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">System Reports</h1>
          <p className="text-slate-500 mt-1">Comprehensive platform analytics and export</p>
        </div>
        <Button onClick={exportCSV} className="gap-2"><Download className="w-4 h-4" /> Export CSV</Button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <StatCard label="Total Users" value={stats.totalUsers} icon={Users} />
        <StatCard label="Alumni" value={stats.totalAlumni} icon={GraduationCap} iconColor="bg-blue-500/10 text-blue-600" />
        <StatCard label="Students" value={stats.totalStudents} icon={Users} iconColor="bg-green-500/10 text-green-600" />
        <StatCard label="Jobs Posted" value={stats.totalJobs} icon={Briefcase} iconColor="bg-purple-500/10 text-purple-600" />
        <StatCard label="Placements" value={stats.totalPlacements} icon={Award} iconColor="bg-amber-500/10 text-amber-600" />
        <StatCard label="Donations" value={`$${stats.totalDonationAmount.toLocaleString()}`} icon={HandCoins} iconColor="bg-emerald-500/10 text-emerald-600" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ChartCard title="User Growth" type="area" data={stats.monthlyGrowth} xKey="month" yKeys={[{ key: 'users', label: 'Users' }, { key: 'alumni', label: 'Alumni' }]} />
        <ChartCard title="Role Distribution" type="pie" data={stats.roleDistribution} pieDataKey="value" pieNameKey="name" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ChartCard title="Department Distribution" type="bar" data={stats.departmentDistribution} xKey="name" yKeys={[{ key: 'value', label: 'Members' }]} />
        <ChartCard title="Batch Year Distribution" type="bar" data={stats.batchDistribution} xKey="name" yKeys={[{ key: 'value', label: 'Alumni' }]} />
      </div>

      <Card className="glass-card">
        <CardHeader><CardTitle className="text-base">Platform Summary</CardTitle></CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[
              { label: 'Applications', value: stats.totalApplications },
              { label: 'Mentorship Sessions', value: stats.totalMentorship },
              { label: 'Connections', value: stats.totalConnections },
              { label: 'Announcements', value: stats.totalAnnouncements },
              { label: 'Events', value: stats.totalEvents },
              { label: 'Pending Approvals', value: stats.pendingApprovals },
              { label: 'Total Donations', value: stats.totalDonations },
              { label: 'Faculty', value: stats.totalFaculty },
            ].map((m) => (
              <div key={m.label} className="p-4 rounded-lg bg-slate-50 dark:bg-slate-800/50">
                <p className="text-sm text-slate-500">{m.label}</p>
                <p className="text-xl font-bold mt-1">{m.value}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
