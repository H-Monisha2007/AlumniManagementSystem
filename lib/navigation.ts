import type { UserRole } from '@/types/database';
import {
  LayoutDashboard, Users, GraduationCap, Briefcase, CalendarDays,
  MessageSquare, Bell, HandCoins, Award, BookOpen, Building2,
  FileBarChart, ShieldCheck, UserCog, Megaphone, HeartHandshake,
  ClipboardList, Star,
} from 'lucide-react';

export interface NavItem {
  label: string;
  href: string;
  icon: typeof LayoutDashboard;
}

export interface NavSection {
  label: string;
  items: NavItem[];
}

type NavConfig = Record<UserRole, NavSection[]>;

export const NAV_CONFIG: NavConfig = {
  SUPER_ADMIN: [
    {
      label: 'Overview',
      items: [
        { label: 'Dashboard', href: '/dashboard/super-admin', icon: LayoutDashboard },
      ],
    },
    {
      label: 'Administration',
      items: [
        { label: 'User Management', href: '/dashboard/super-admin/users', icon: UserCog },
        { label: 'Approvals', href: '/dashboard/super-admin/approvals', icon: ShieldCheck },
        { label: 'Audit Logs', href: '/dashboard/super-admin/audit-logs', icon: FileBarChart },
      ],
    },
    {
      label: 'Platform',
      items: [
        { label: 'Alumni Directory', href: '/dashboard/alumni-directory', icon: GraduationCap },
        { label: 'Jobs', href: '/dashboard/jobs', icon: Briefcase },
        { label: 'Events', href: '/dashboard/events', icon: CalendarDays },
        { label: 'Announcements', href: '/dashboard/announcements', icon: Megaphone },
        { label: 'Donations', href: '/dashboard/donations', icon: HandCoins },
        { label: 'Reports', href: '/dashboard/super-admin/reports', icon: FileBarChart },
      ],
    },
  ],
  ADMIN: [
    {
      label: 'Overview',
      items: [
        { label: 'Dashboard', href: '/dashboard/admin', icon: LayoutDashboard },
      ],
    },
    {
      label: 'Management',
      items: [
        { label: 'User Management', href: '/dashboard/admin/users', icon: UserCog },
        { label: 'Approvals', href: '/dashboard/admin/approvals', icon: ShieldCheck },
        { label: 'Announcements', href: '/dashboard/announcements', icon: Megaphone },
      ],
    },
    {
      label: 'Platform',
      items: [
        { label: 'Alumni Directory', href: '/dashboard/alumni-directory', icon: GraduationCap },
        { label: 'Student Directory', href: '/dashboard/students', icon: Users },
        { label: 'Jobs', href: '/dashboard/jobs', icon: Briefcase },
        { label: 'Events', href: '/dashboard/events', icon: CalendarDays },
        { label: 'Donations', href: '/dashboard/donations', icon: HandCoins },
        { label: 'Reports', href: '/dashboard/admin/reports', icon: FileBarChart },
      ],
    },
  ],
  ALUMNI: [
    {
      label: 'Overview',
      items: [
        { label: 'Dashboard', href: '/dashboard/alumni', icon: LayoutDashboard },
      ],
    },
    {
      label: 'Network',
      items: [
        { label: 'Alumni Directory', href: '/dashboard/alumni-directory', icon: GraduationCap },
        { label: 'Events', href: '/dashboard/events', icon: CalendarDays },
        { label: 'Messages', href: '/dashboard/messages', icon: MessageSquare },
        { label: 'Mentorship', href: '/dashboard/mentorship', icon: HeartHandshake },
      ],
    },
    {
      label: 'Career',
      items: [
        { label: 'Jobs', href: '/dashboard/jobs', icon: Briefcase },
        { label: 'My Applications', href: '/dashboard/applications', icon: ClipboardList },
      ],
    },
    {
      label: 'Personal',
      items: [
        { label: 'My Profile', href: '/dashboard/profile', icon: UserCog },
        { label: 'Donations', href: '/dashboard/donations', icon: HandCoins },
        { label: 'Notifications', href: '/dashboard/notifications', icon: Bell },
      ],
    },
  ],
  STUDENT: [
    {
      label: 'Overview',
      items: [
        { label: 'Dashboard', href: '/dashboard/student', icon: LayoutDashboard },
      ],
    },
    {
      label: 'Network',
      items: [
        { label: 'Alumni Directory', href: '/dashboard/alumni-directory', icon: GraduationCap },
        { label: 'Events', href: '/dashboard/events', icon: CalendarDays },
        { label: 'Messages', href: '/dashboard/messages', icon: MessageSquare },
        { label: 'Mentorship', href: '/dashboard/mentorship', icon: HeartHandshake },
      ],
    },
    {
      label: 'Career',
      items: [
        { label: 'Jobs & Internships', href: '/dashboard/jobs', icon: Briefcase },
        { label: 'My Applications', href: '/dashboard/applications', icon: ClipboardList },
        { label: 'Bookmarks', href: '/dashboard/bookmarks', icon: Star },
      ],
    },
    {
      label: 'Personal',
      items: [
        { label: 'My Profile', href: '/dashboard/profile', icon: UserCog },
        { label: 'Notifications', href: '/dashboard/notifications', icon: Bell },
      ],
    },
  ],
  FACULTY: [
    {
      label: 'Overview',
      items: [
        { label: 'Dashboard', href: '/dashboard/faculty', icon: LayoutDashboard },
      ],
    },
    {
      label: 'Manage',
      items: [
        { label: 'Alumni Directory', href: '/dashboard/alumni-directory', icon: GraduationCap },
        { label: 'Student Directory', href: '/dashboard/students', icon: Users },
        { label: 'Events', href: '/dashboard/events', icon: CalendarDays },
        { label: 'Announcements', href: '/dashboard/announcements', icon: Megaphone },
      ],
    },
    {
      label: 'Insights',
      items: [
        { label: 'Placements', href: '/dashboard/placements', icon: Award },
        { label: 'Reports', href: '/dashboard/faculty/reports', icon: FileBarChart },
      ],
    },
  ],
  PLACEMENT_OFFICER: [
    {
      label: 'Overview',
      items: [
        { label: 'Dashboard', href: '/dashboard/placement', icon: LayoutDashboard },
      ],
    },
    {
      label: 'Placement',
      items: [
        { label: 'Jobs', href: '/dashboard/jobs', icon: Briefcase },
        { label: 'Placements', href: '/dashboard/placements', icon: Award },
        { label: 'Student Directory', href: '/dashboard/students', icon: Users },
        { label: 'Companies', href: '/dashboard/companies', icon: Building2 },
      ],
    },
    {
      label: 'Insights',
      items: [
        { label: 'Reports', href: '/dashboard/placement/reports', icon: FileBarChart },
        { label: 'Announcements', href: '/dashboard/announcements', icon: Megaphone },
      ],
    },
  ],
  EMPLOYER: [
    {
      label: 'Overview',
      items: [
        { label: 'Dashboard', href: '/dashboard/employer', icon: LayoutDashboard },
      ],
    },
    {
      label: 'Recruitment',
      items: [
        { label: 'Jobs', href: '/dashboard/jobs', icon: Briefcase },
        { label: 'Applications', href: '/dashboard/applications', icon: ClipboardList },
        { label: 'Alumni Directory', href: '/dashboard/alumni-directory', icon: GraduationCap },
        { label: 'Student Directory', href: '/dashboard/students', icon: Users },
      ],
    },
    {
      label: 'Company',
      items: [
        { label: 'Company Profile', href: '/dashboard/company', icon: Building2 },
        { label: 'My Profile', href: '/dashboard/profile', icon: UserCog },
      ],
    },
  ],
};
