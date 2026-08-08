'use client';

import { Users, GraduationCap, Briefcase, CalendarDays, HandCoins, ShieldCheck, Megaphone, ClipboardList } from 'lucide-react';
import Link from 'next/link';
import { useDashboardStats } from '@/hooks/use-dashboard-stats';
import { StatCard } from '@/components/shared/stat-card';
import { ChartCard } from '@/components/shared/chart-card';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

export default function AdminDashboard() {
  const { stats, loading } = useDashboardStats();

  if (loading || !stats) {
    return <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">{Array.from({ length: 8 }).map((_, i) => <div key={i} className="h-28 rounded-xl bg-slate-200/50 animate-pulse" />)}</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Admin Dashboard</h1>
          <p className="text-slate-500 mt-1">Manage alumni, students, and platform activity</p>
        </div>
        <Link href="/dashboard/admin/approvals">
          <Button variant={stats.pendingApprovals > 0 ? 'default' : 'outline'} className="gap-2">
            <ShieldCheck className="w-4 h-4" />
            {stats.pendingApprovals} Pending Approvals
          </Button>
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total Users" value={stats.totalUsers} icon={Users} />
        <StatCard label="Alumni" value={stats.totalAlumni} icon={GraduationCap} iconColor="bg-blue-500/10 text-blue-600" />
        <StatCard label="Students" value={stats.totalStudents} icon={Users} iconColor="bg-green-500/10 text-green-600" />
        <StatCard label="Pending Approvals" value={stats.pendingApprovals} icon={ShieldCheck} iconColor="bg-orange-500/10 text-orange-600" />
        <StatCard label="Jobs" value={stats.totalJobs} icon={Briefcase} iconColor="bg-purple-500/10 text-purple-600" />
        <StatCard label="Events" value={stats.totalEvents} icon={CalendarDays} iconColor="bg-teal-500/10 text-teal-600" />
        <StatCard label="Donations" value={`$${stats.totalDonationAmount.toLocaleString()}`} icon={HandCoins} iconColor="bg-emerald-500/10 text-emerald-600" />
        <StatCard label="Applications" value={stats.totalApplications} icon={ClipboardList} iconColor="bg-pink-500/10 text-pink-600" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ChartCard title="User Growth" type="area" data={stats.monthlyGrowth} xKey="month" yKeys={[{ key: 'users', label: 'Users' }]} />
        <ChartCard title="Role Distribution" type="pie" data={stats.roleDistribution} pieDataKey="value" pieNameKey="name" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ChartCard title="Department Distribution" type="bar" data={stats.departmentDistribution} xKey="name" yKeys={[{ key: 'value', label: 'Members' }]} />
        <Card className="glass-card">
          <CardHeader><CardTitle className="text-base">Quick Actions</CardTitle></CardHeader>
          <CardContent className="grid grid-cols-2 gap-3">
            <Link href="/dashboard/admin/users"><Button variant="outline" className="w-full justify-start gap-2"><Users className="w-4 h-4" /> Manage Users</Button></Link>
            <Link href="/dashboard/admin/approvals"><Button variant="outline" className="w-full justify-start gap-2"><ShieldCheck className="w-4 h-4" /> Approvals</Button></Link>
            <Link href="/dashboard/announcements"><Button variant="outline" className="w-full justify-start gap-2"><Megaphone className="w-4 h-4" /> Announcements</Button></Link>
            <Link href="/dashboard/events"><Button variant="outline" className="w-full justify-start gap-2"><CalendarDays className="w-4 h-4" /> Events</Button></Link>
            <Link href="/dashboard/admin/reports"><Button variant="outline" className="w-full justify-start gap-2"><ClipboardList className="w-4 h-4" /> Reports</Button></Link>
            <Link href="/dashboard/donations"><Button variant="outline" className="w-full justify-start gap-2"><HandCoins className="w-4 h-4" /> Donations</Button></Link>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
