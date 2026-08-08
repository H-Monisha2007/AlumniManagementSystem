'use client';

import { Users, GraduationCap, Briefcase, CalendarDays, HandCoins, Award, MessageSquare, HeartHandshake, Building2, ShieldCheck } from 'lucide-react';
import { useDashboardStats } from '@/hooks/use-dashboard-stats';
import { StatCard } from '@/components/shared/stat-card';
import { ChartCard } from '@/components/shared/chart-card';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { ROLE_LABELS, ROLE_BADGE_COLORS } from '@/lib/roles';

export default function SuperAdminDashboard() {
  const { stats, loading } = useDashboardStats();

  if (loading || !stats) {
    return <div className="space-y-6"><div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">{Array.from({ length: 8 }).map((_, i) => <div key={i} className="h-28 rounded-xl bg-slate-200/50 dark:bg-slate-800/50 animate-pulse" />)}</div></div>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Super Admin Dashboard</h1>
        <p className="text-slate-500 mt-1">Complete system overview and platform health</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total Users" value={stats.totalUsers} icon={Users} iconColor="bg-sky-500/10 text-sky-600" />
        <StatCard label="Alumni" value={stats.totalAlumni} icon={GraduationCap} iconColor="bg-blue-500/10 text-blue-600" />
        <StatCard label="Students" value={stats.totalStudents} icon={Users} iconColor="bg-green-500/10 text-green-600" />
        <StatCard label="Faculty" value={stats.totalFaculty} icon={ShieldCheck} iconColor="bg-purple-500/10 text-purple-600" />
        <StatCard label="Employers" value={stats.totalEmployers} icon={Building2} iconColor="bg-pink-500/10 text-pink-600" />
        <StatCard label="Jobs" value={stats.totalJobs} icon={Briefcase} iconColor="bg-orange-500/10 text-orange-600" />
        <StatCard label="Events" value={stats.totalEvents} icon={CalendarDays} iconColor="bg-teal-500/10 text-teal-600" />
        <StatCard label="Donations" value={`$${stats.totalDonationAmount.toLocaleString()}`} icon={HandCoins} iconColor="bg-emerald-500/10 text-emerald-600" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ChartCard title="User Growth" description="Monthly new registrations" type="area" data={stats.monthlyGrowth} xKey="month" yKeys={[{ key: 'users', label: 'Users' }, { key: 'alumni', label: 'Alumni' }]} />
        <ChartCard title="Role Distribution" description="Users by role" type="pie" data={stats.roleDistribution} pieDataKey="value" pieNameKey="name" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ChartCard title="Department Distribution" type="bar" data={stats.departmentDistribution} xKey="name" yKeys={[{ key: 'value', label: 'Members' }]} />
        <ChartCard title="Batch Year Distribution" type="bar" data={stats.batchDistribution} xKey="name" yKeys={[{ key: 'value', label: 'Alumni' }]} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="glass-card lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-base">Recent Users</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {stats.recentUsers.map((user) => (
                <div key={user.id} className="flex items-center gap-3 p-2 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800/50">
                  <Avatar className="w-9 h-9">
                    <AvatarFallback className="bg-sky-500/20 text-sky-700 dark:text-sky-300 text-xs">
                      {user.full_name.split(' ').map(n => n[0]).join('').slice(0, 2)}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{user.full_name}</p>
                    <p className="text-xs text-slate-500 truncate">{user.email}</p>
                  </div>
                  <Badge variant="secondary" className={ROLE_BADGE_COLORS[user.role]}>{ROLE_LABELS[user.role]}</Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="glass-card">
          <CardHeader>
            <CardTitle className="text-base">Platform Metrics</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {[
              { label: 'Pending Approvals', value: stats.pendingApprovals, icon: ShieldCheck },
              { label: 'Total Applications', value: stats.totalApplications, icon: Briefcase },
              { label: 'Placements', value: stats.totalPlacements, icon: Award },
              { label: 'Mentorship Sessions', value: stats.totalMentorship, icon: HeartHandshake },
              { label: 'Connections', value: stats.totalConnections, icon: MessageSquare },
              { label: 'Announcements', value: stats.totalAnnouncements, icon: CalendarDays },
            ].map((m) => (
              <div key={m.label} className="flex items-center justify-between p-2 rounded-lg bg-slate-50 dark:bg-slate-800/50">
                <div className="flex items-center gap-2">
                  <m.icon className="w-4 h-4 text-slate-400" />
                  <span className="text-sm">{m.label}</span>
                </div>
                <span className="font-semibold">{m.value}</span>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
