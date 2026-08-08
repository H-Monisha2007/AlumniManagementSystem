'use client';

import { useEffect, useState, useCallback } from 'react';
import { ShieldCheck, CheckCircle, XCircle } from 'lucide-react';
import { supabase } from '@/lib/supabase/client';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Skeleton } from '@/components/ui/skeleton';
import type { Profile } from '@/types/database';
import { ROLE_LABELS, ROLE_BADGE_COLORS } from '@/lib/roles';
import { toast } from 'sonner';

export default function SuperAdminApprovalsPage() {
  const [pending, setPending] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchPending = useCallback(async () => {
    setLoading(true);
    const { data } = await supabase.from('profiles').select('*').is('approved_at', null).order('created_at', { ascending: false });
    setPending((data ?? []) as Profile[]);
    setLoading(false);
  }, []);

  useEffect(() => { fetchPending(); }, [fetchPending]);

  const approve = async (userId: string) => {
    const { error } = await supabase.from('profiles').update({ approved_at: new Date().toISOString(), is_verified: true }).eq('id', userId);
    if (error) { toast.error(error.message); } else { toast.success('User approved'); fetchPending(); }
  };

  const reject = async (userId: string) => {
    const { error } = await supabase.from('profiles').delete().eq('id', userId);
    if (error) { toast.error(error.message); } else { toast.success('Registration rejected'); fetchPending(); }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Pending Approvals</h1>
        <p className="text-slate-500 mt-1">Review and approve new registrations</p>
      </div>

      {loading ? (
        <div className="space-y-3">{Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-20 rounded-lg" />)}</div>
      ) : pending.length === 0 ? (
        <Card className="glass-card"><CardContent className="py-12 text-center text-slate-500">
          <ShieldCheck className="w-10 h-10 mx-auto mb-3 text-green-500" />
          No pending approvals. Everyone is up to date!
        </CardContent></Card>
      ) : (
        <div className="space-y-3">
          {pending.map((u) => (
            <Card key={u.id} className="glass-card hover:shadow-md transition-all">
              <CardContent className="p-4 flex flex-col sm:flex-row sm:items-center gap-3">
                <Avatar className="w-10 h-10 shrink-0"><AvatarFallback className="bg-amber-500/10 text-amber-700 dark:text-amber-300 text-xs">{u.full_name.split(' ').map(n => n[0]).join('').slice(0, 2)}</AvatarFallback></Avatar>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="font-medium text-sm truncate">{u.full_name}</p>
                    <Badge variant="secondary" className={`text-xs ${ROLE_BADGE_COLORS[u.role]}`}>{ROLE_LABELS[u.role]}</Badge>
                  </div>
                  <p className="text-xs text-slate-500 truncate">{u.email} • Registered {new Date(u.created_at).toLocaleDateString()}</p>
                </div>
                <div className="flex gap-2 shrink-0">
                  <Button size="sm" className="gap-1.5" onClick={() => approve(u.id)}><CheckCircle className="w-3.5 h-3.5" /> Approve</Button>
                  <Button size="sm" variant="outline" className="gap-1.5 text-red-600" onClick={() => reject(u.id)}><XCircle className="w-3.5 h-3.5" /> Reject</Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
