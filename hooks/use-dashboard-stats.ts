'use client';

import { supabase } from '@/lib/supabase/client';
import type { Profile } from '@/types/database';
import { useEffect, useState, useCallback } from 'react';

export interface DashboardStats {
  totalUsers: number;
  totalAlumni: number;
  totalStudents: number;
  totalFaculty: number;
  totalEmployers: number;
  totalJobs: number;
  totalEvents: number;
  totalApplications: number;
  totalPlacements: number;
  totalDonations: number;
  totalDonationAmount: number;
  pendingApprovals: number;
  totalMentorship: number;
  totalConnections: number;
  totalAnnouncements: number;
  recentUsers: Profile[];
  roleDistribution: { name: string; value: number }[];
  monthlyGrowth: { month: string; users: number; alumni: number }[];
  departmentDistribution: { name: string; value: number }[];
  batchDistribution: { name: string; value: number }[];
}

export function useDashboardStats() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  const fetch = useCallback(async () => {
    setLoading(true);

    const [profilesRes, jobsRes, eventsRes, appsRes, placementsRes, donationsRes, mentorshipRes, connectionsRes, announcementsRes, pendingRes] = await Promise.all([
      supabase.from('profiles').select('*'),
      supabase.from('jobs').select('*', { count: 'exact', head: true }),
      supabase.from('events').select('*', { count: 'exact', head: true }),
      supabase.from('applications').select('*', { count: 'exact', head: true }),
      supabase.from('placements').select('*', { count: 'exact', head: true }),
      supabase.from('donations').select('*'),
      supabase.from('mentorship_sessions').select('*', { count: 'exact', head: true }),
      supabase.from('connections').select('*', { count: 'exact', head: true }),
      supabase.from('announcements').select('*', { count: 'exact', head: true }),
      supabase.from('profiles').select('*', { count: 'exact', head: true }).is('approved_at', null),
    ]);

    const profiles = (profilesRes.data ?? []) as Profile[];
    const donations = donationsRes.data ?? [];

    const roleCount = (role: string) => profiles.filter(p => p.role === role).length;

    const roleDistribution = [
      { name: 'Super Admin', value: roleCount('SUPER_ADMIN') },
      { name: 'Admin', value: roleCount('ADMIN') },
      { name: 'Alumni', value: roleCount('ALUMNI') },
      { name: 'Student', value: roleCount('STUDENT') },
      { name: 'Faculty', value: roleCount('FACULTY') },
      { name: 'Placement', value: roleCount('PLACEMENT_OFFICER') },
      { name: 'Employer', value: roleCount('EMPLOYER') },
    ].filter(r => r.value > 0);

    const deptMap = new Map<string, number>();
    profiles.forEach(p => {
      if (p.department) deptMap.set(p.department, (deptMap.get(p.department) ?? 0) + 1);
    });
    const departmentDistribution = Array.from(deptMap.entries()).map(([name, value]) => ({ name, value }));

    const batchMap = new Map<string, number>();
    profiles.forEach(p => {
      if (p.batch_year) batchMap.set(String(p.batch_year), (batchMap.get(String(p.batch_year)) ?? 0) + 1);
    });
    const batchDistribution = Array.from(batchMap.entries()).map(([name, value]) => ({ name, value }));

    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const now = new Date();
    const monthlyGrowth = months.slice(Math.max(0, now.getMonth() - 5), now.getMonth() + 1).map(month => {
      const count = profiles.filter(p => {
        const d = new Date(p.created_at);
        return d.getMonth() === months.indexOf(month) && d.getFullYear() === now.getFullYear();
      }).length;
      const alumniCount = profiles.filter(p => p.role === 'ALUMNI' && new Date(p.created_at).getMonth() === months.indexOf(month)).length;
      return { month, users: count, alumni: alumniCount };
    });

    setStats({
      totalUsers: profiles.length,
      totalAlumni: roleCount('ALUMNI'),
      totalStudents: roleCount('STUDENT'),
      totalFaculty: roleCount('FACULTY'),
      totalEmployers: roleCount('EMPLOYER'),
      totalJobs: jobsRes.count ?? 0,
      totalEvents: eventsRes.count ?? 0,
      totalApplications: appsRes.count ?? 0,
      totalPlacements: placementsRes.count ?? 0,
      totalDonations: donations.length,
      totalDonationAmount: donations.reduce((sum, d) => sum + Number(d.amount), 0),
      pendingApprovals: pendingRes.count ?? 0,
      totalMentorship: mentorshipRes.count ?? 0,
      totalConnections: connectionsRes.count ?? 0,
      totalAnnouncements: announcementsRes.count ?? 0,
      recentUsers: profiles.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()).slice(0, 5),
      roleDistribution,
      monthlyGrowth,
      departmentDistribution,
      batchDistribution,
    });
    setLoading(false);
  }, []);

  useEffect(() => { fetch(); }, [fetch]);

  return { stats, loading, refetch: fetch };
}
