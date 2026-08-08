import type { UserRole } from '@/types/database';

export const ROLE_LABELS: Record<UserRole, string> = {
  SUPER_ADMIN: 'Super Admin',
  ADMIN: 'Admin',
  ALUMNI: 'Alumni',
  STUDENT: 'Student',
  FACULTY: 'Faculty',
  PLACEMENT_OFFICER: 'Placement Officer',
  EMPLOYER: 'Employer',
};

export const ROLE_BADGE_COLORS: Record<UserRole, string> = {
  SUPER_ADMIN: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
  ADMIN: 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400',
  ALUMNI: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
  STUDENT: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
  FACULTY: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400',
  PLACEMENT_OFFICER: 'bg-teal-100 text-teal-700 dark:bg-teal-900/30 dark:text-teal-400',
  EMPLOYER: 'bg-pink-100 text-pink-700 dark:bg-pink-900/30 dark:text-pink-400',
};

export const ROLE_DASHBOARD_PATH: Record<UserRole, string> = {
  SUPER_ADMIN: '/dashboard/super-admin',
  ADMIN: '/dashboard/admin',
  ALUMNI: '/dashboard/alumni',
  STUDENT: '/dashboard/student',
  FACULTY: '/dashboard/faculty',
  PLACEMENT_OFFICER: '/dashboard/placement',
  EMPLOYER: '/dashboard/employer',
};

export const ADMIN_ROLES: UserRole[] = ['SUPER_ADMIN', 'ADMIN'];
export const STAFF_ROLES: UserRole[] = ['SUPER_ADMIN', 'ADMIN', 'FACULTY', 'PLACEMENT_OFFICER'];

export function canManageUsers(role: UserRole): boolean {
  return ADMIN_ROLES.includes(role);
}

export function canPostJobs(role: UserRole): boolean {
  return role === 'EMPLOYER' || role === 'PLACEMENT_OFFICER' || ADMIN_ROLES.includes(role);
}

export function canManageEvents(role: UserRole): boolean {
  return STAFF_ROLES.includes(role);
}

export function canViewAuditLogs(role: UserRole): boolean {
  return ADMIN_ROLES.includes(role);
}

export function canManagePlacements(role: UserRole): boolean {
  return role === 'PLACEMENT_OFFICER' || ADMIN_ROLES.includes(role);
}
