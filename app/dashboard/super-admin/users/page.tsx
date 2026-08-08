'use client';

import { useEffect, useState, useCallback } from 'react';
import { Search, ShieldCheck, Trash2, CheckCircle, XCircle, Users, Activity } from 'lucide-react';
import { supabase } from '@/lib/supabase/client';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import type { Profile, UserRole } from '@/types/database';
import { ROLE_LABELS, ROLE_BADGE_COLORS } from '@/lib/roles';
import { toast } from 'sonner';

export default function SuperAdminUsersPage() {
  const [users, setUsers] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    let query = supabase.from('profiles').select('*').order('created_at', { ascending: false });
    if (search) query = query.or(`full_name.ilike.%${search}%,email.ilike.%${search}%`);
    if (roleFilter !== 'all') query = query.eq('role', roleFilter);
    const { data } = await query.limit(100);
    setUsers((data ?? []) as Profile[]);
    setLoading(false);
  }, [search, roleFilter]);

  useEffect(() => { fetchUsers(); }, [fetchUsers]);

  const updateRole = async (userId: string, role: UserRole) => {
    const { error } = await supabase.from('profiles').update({ role }).eq('id', userId);
    if (error) { toast.error(error.message); } else { toast.success('Role updated'); fetchUsers(); }
  };

  const toggleVerification = async (userId: string, current: boolean) => {
    const { error } = await supabase.from('profiles').update({ is_verified: !current }).eq('id', userId);
    if (error) { toast.error(error.message); } else { toast.success(!current ? 'User verified' : 'Verification removed'); fetchUsers(); }
  };

  const deleteUser = async (userId: string) => {
    const { error: profileError } = await supabase.from('profiles').delete().eq('id', userId);
    if (profileError) { toast.error(profileError.message); return; }
    toast.success('User deleted');
    fetchUsers();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">User Management</h1>
        <p className="text-slate-500 mt-1">Full system user administration</p>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <Input placeholder="Search by name or email..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" />
        </div>
        <Select value={roleFilter} onValueChange={setRoleFilter}>
          <SelectTrigger className="w-full sm:w-48"><SelectValue placeholder="All Roles" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Roles</SelectItem>
            {Object.entries(ROLE_LABELS).map(([key, label]) => <SelectItem key={key} value={key}>{label}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>

      {loading ? (
        <div className="space-y-3">{Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-16 rounded-lg" />)}</div>
      ) : users.length === 0 ? (
        <Card className="glass-card"><CardContent className="py-12 text-center text-slate-500"><Users className="w-10 h-10 mx-auto mb-3 opacity-40" />No users found</CardContent></Card>
      ) : (
        <div className="space-y-3">
          {users.map((u) => (
            <Card key={u.id} className="glass-card hover:shadow-md transition-all">
              <CardContent className="p-4 flex flex-col sm:flex-row sm:items-center gap-3">
                <Avatar className="w-10 h-10 shrink-0"><AvatarFallback className="bg-sky-500/10 text-sky-700 dark:text-sky-300 text-xs">{u.full_name.split(' ').map(n => n[0]).join('').slice(0, 2)}</AvatarFallback></Avatar>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="font-medium text-sm truncate">{u.full_name}</p>
                    {u.is_verified && <ShieldCheck className="w-3.5 h-3.5 text-sky-500" />}
                    {!u.approved_at && <Badge variant="outline" className="text-xs text-amber-600">Pending</Badge>}
                  </div>
                  <p className="text-xs text-slate-500 truncate">{u.email}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <Badge variant="secondary" className={`text-xs ${ROLE_BADGE_COLORS[u.role]}`}>{ROLE_LABELS[u.role]}</Badge>
                  <Select value={u.role} onValueChange={(v) => updateRole(u.id, v as UserRole)}>
                    <SelectTrigger className="w-32 h-8 text-xs"><SelectValue /></SelectTrigger>
                    <SelectContent>{Object.entries(ROLE_LABELS).map(([key, label]) => <SelectItem key={key} value={key}>{label}</SelectItem>)}</SelectContent>
                  </Select>
                  <Button size="icon" variant="ghost" className="h-8 w-8" onClick={() => toggleVerification(u.id, u.is_verified)} title={u.is_verified ? 'Remove verification' : 'Verify user'}>
                    {u.is_verified ? <CheckCircle className="w-4 h-4 text-sky-500" /> : <XCircle className="w-4 h-4 text-slate-400" />}
                  </Button>
                  <Button size="icon" variant="ghost" className="h-8 w-8 text-red-500" onClick={() => deleteUser(u.id)}><Trash2 className="w-4 h-4" /></Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
