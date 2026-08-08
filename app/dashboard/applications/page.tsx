'use client';

import { useEffect, useState, useCallback } from 'react';
import { Briefcase, Calendar, CheckCircle, XCircle, Clock, Mail } from 'lucide-react';
import { supabase } from '@/lib/supabase/client';
import { useAuth } from '@/lib/auth/context';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import type { Application } from '@/types/database';
import { toast } from 'sonner';

const STATUS_CONFIG: Record<string, { icon: typeof Clock; color: string; label: string }> = {
  PENDING: { icon: Clock, color: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400', label: 'Pending' },
  SHORTLISTED: { icon: CheckCircle, color: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400', label: 'Shortlisted' },
  ACCEPTED: { icon: CheckCircle, color: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400', label: 'Accepted' },
  REJECTED: { icon: XCircle, color: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400', label: 'Rejected' },
};

export default function ApplicationsPage() {
  const { profile } = useAuth();
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('all');
  const isEmployer = profile?.role === 'EMPLOYER';
  const isPlacement = profile?.role === 'PLACEMENT_OFFICER';

  const fetchApplications = useCallback(async () => {
    if (!profile) return;
    setLoading(true);
    let query = supabase.from('applications').select('*, job:jobs(*), applicant:profiles!applications_applicant_id_fkey(*)');
    if (isEmployer) {
      const { data: myJobs } = await supabase.from('jobs').select('id').eq('posted_by', profile.id);
      const jobIds = (myJobs ?? []).map(j => j.id);
      if (jobIds.length === 0) { setApplications([]); setLoading(false); return; }
      query = query.in('job_id', jobIds);
    } else if (isPlacement) {
      // see all
    } else {
      query = query.eq('applicant_id', profile.id);
    }
    if (statusFilter !== 'all') query = query.eq('status', statusFilter);
    query = query.order('created_at', { ascending: false });
    const { data } = await query;
    setApplications((data ?? []) as Application[]);
    setLoading(false);
  }, [profile, isEmployer, isPlacement, statusFilter]);

  useEffect(() => { fetchApplications(); }, [fetchApplications]);

  const updateStatus = async (appId: string, status: string) => {
    const { error } = await supabase.from('applications').update({ status }).eq('id', appId);
    if (error) {
      toast.error(error.message);
    } else {
      toast.success(`Application ${status.toLowerCase()}`);
      await fetchApplications();
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">{isEmployer ? 'Received Applications' : 'My Applications'}</h1>
          <p className="text-slate-500 mt-1">{isEmployer ? 'Review and manage candidate applications' : 'Track your job applications'}</p>
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-40"><SelectValue placeholder="Status" /></SelectTrigger>
          <SelectContent><SelectItem value="all">All Status</SelectItem><SelectItem value="PENDING">Pending</SelectItem><SelectItem value="SHORTLISTED">Shortlisted</SelectItem><SelectItem value="ACCEPTED">Accepted</SelectItem><SelectItem value="REJECTED">Rejected</SelectItem></SelectContent>
        </Select>
      </div>

      {loading ? (
        <div className="space-y-4">{Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-28 rounded-xl" />)}</div>
      ) : applications.length === 0 ? (
        <Card className="glass-card"><CardContent className="py-12 text-center text-slate-500">No applications found</CardContent></Card>
      ) : (
        <div className="space-y-4">
          {applications.map((app) => {
            const statusCfg = STATUS_CONFIG[app.status] ?? STATUS_CONFIG.PENDING;
            const StatusIcon = statusCfg.icon;
            return (
              <Card key={app.id} className="glass-card hover:shadow-lg transition-all">
                <CardContent className="p-5">
                  <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-sky-500/10 flex items-center justify-center shrink-0">
                      <Briefcase className="w-6 h-6 text-sky-600" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold">{app.job?.title ?? 'Job'}</h3>
                      {isEmployer || isPlacement ? (
                        <div className="flex items-center gap-2 mt-1">
                          <Avatar className="w-6 h-6"><AvatarFallback className="text-xs bg-slate-200 dark:bg-slate-700">{app.applicant?.full_name?.split(' ').map(n => n[0]).join('').slice(0, 2)}</AvatarFallback></Avatar>
                          <span className="text-sm text-slate-500">{app.applicant?.full_name}</span>
                          <span className="text-xs text-slate-400">• {app.applicant?.email}</span>
                        </div>
                      ) : (
                        <p className="text-sm text-slate-500 mt-0.5">Applied on {new Date(app.created_at).toLocaleDateString()}</p>
                      )}
                      {app.interview_date && (
                        <p className="text-xs text-slate-500 mt-1 flex items-center gap-1"><Calendar className="w-3 h-3" /> Interview: {app.interview_date ? new Date(app.interview_date).toLocaleString() : 'Not scheduled'}</p>
                      )}
                    </div>
                    <div className="flex items-center gap-3">
                      <Badge className={`${statusCfg.color} border-0`}>
                        <StatusIcon className="w-3 h-3 mr-1" /> {statusCfg.label}
                      </Badge>
                      {(isEmployer || isPlacement) && app.status === 'PENDING' && (
                        <div className="flex gap-1.5">
                          <Button size="sm" variant="outline" className="gap-1 text-green-600" onClick={() => updateStatus(app.id, 'SHORTLISTED')}><CheckCircle className="w-3.5 h-3.5" /></Button>
                          <Button size="sm" variant="outline" className="gap-1 text-red-600" onClick={() => updateStatus(app.id, 'REJECTED')}><XCircle className="w-3.5 h-3.5" /></Button>
                        </div>
                      )}
                      {(isEmployer || isPlacement) && app.status === 'SHORTLISTED' && (
                        <Button size="sm" className="gap-1" onClick={() => updateStatus(app.id, 'ACCEPTED')}><Mail className="w-3.5 h-3.5" /> Accept</Button>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
