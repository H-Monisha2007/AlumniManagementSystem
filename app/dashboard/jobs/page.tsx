'use client';

import { useEffect, useState, useCallback } from 'react';
import { Search, Briefcase, MapPin, DollarSign, Calendar, Plus, Building2 } from 'lucide-react';
import { supabase } from '@/lib/supabase/client';
import { useAuth } from '@/lib/auth/context';
import { canPostJobs } from '@/lib/roles';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Skeleton } from '@/components/ui/skeleton';
import type { Job } from '@/types/database';
import { toast } from 'sonner';

export default function JobsPage() {
  const { profile } = useAuth();
  const [jobs, setJobs] = useState<(Job & { company?: { name: string } | null })[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [appliedJobs, setAppliedJobs] = useState<Set<string>>(new Set());
  const [newJob, setNewJob] = useState({ title: '', description: '', type: 'FULL_TIME', location: '', salary: '', experience_min: '0', skills: '', deadline: '' });

  const fetchJobs = useCallback(async () => {
    setLoading(true);
    let query = supabase.from('jobs').select('*, company:companies(name), posted_by_profile:profiles!jobs_posted_by_fkey(full_name)').eq('is_active', true).order('created_at', { ascending: false });
    if (search) query = query.or(`title.ilike.%${search}%,location.ilike.%${search}%`);
    if (typeFilter !== 'all') query = query.eq('type', typeFilter);
    const { data } = await query.limit(50);
    setJobs((data ?? []) as (Job & { company?: { name: string } | null })[]);
    setLoading(false);
  }, [search, typeFilter]);

  const fetchApplied = useCallback(async () => {
    if (!profile) return;
    const { data } = await supabase.from('applications').select('job_id').eq('applicant_id', profile.id);
    setAppliedJobs(new Set((data ?? []).map(a => a.job_id)));
  }, [profile]);

  useEffect(() => { fetchJobs(); }, [fetchJobs]);
  useEffect(() => { fetchApplied(); }, [fetchApplied]);

  const handleApply = async (jobId: string) => {
    if (!profile) return;
    if (appliedJobs.has(jobId)) return;
    const { error } = await supabase.from('applications').insert({ job_id: jobId, applicant_id: profile.id, status: 'PENDING' });
    if (error) {
      toast.error(error.message);
    } else {
      toast.success('Application submitted!');
      setAppliedJobs(prev => new Set(prev).add(jobId));
    }
  };

  const handlePostJob = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;
    const { data: companyData } = await supabase.from('companies').select('id').eq('owner_id', profile.id).maybeSingle();
    const skillsArray = newJob.skills.split(',').map(s => s.trim()).filter(Boolean);
    const { error } = await supabase.from('jobs').insert({
      posted_by: profile.id,
      company_id: companyData?.id ?? null,
      title: newJob.title,
      description: newJob.description,
      type: newJob.type,
      location: newJob.location || null,
      salary: newJob.salary || null,
      experience_min: Number(newJob.experience_min) || 0,
      skills_required: skillsArray.length > 0 ? skillsArray : null,
      application_deadline: newJob.deadline || null,
      is_active: true,
    });
    if (error) {
      toast.error(error.message);
    } else {
      toast.success('Job posted successfully!');
      setDialogOpen(false);
      setNewJob({ title: '', description: '', type: 'FULL_TIME', location: '', salary: '', experience_min: '0', skills: '', deadline: '' });
      fetchJobs();
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Job Portal</h1>
          <p className="text-slate-500 mt-1">Browse and apply to job opportunities</p>
        </div>
        {profile && canPostJobs(profile.role) && (
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild><Button className="gap-2"><Plus className="w-4 h-4" /> Post a Job</Button></DialogTrigger>
            <DialogContent className="max-w-lg">
              <DialogHeader><DialogTitle>Post a New Job</DialogTitle><DialogDescription>Fill in the job details below</DialogDescription></DialogHeader>
              <form onSubmit={handlePostJob} className="space-y-4">
                <div className="space-y-2"><Label htmlFor="title">Job Title</Label><Input id="title" value={newJob.title} onChange={(e) => setNewJob({ ...newJob, title: e.target.value })} required /></div>
                <div className="space-y-2"><Label htmlFor="description">Description</Label><Textarea id="description" value={newJob.description} onChange={(e) => setNewJob({ ...newJob, description: e.target.value })} rows={3} /></div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2"><Label>Type</Label><Select value={newJob.type} onValueChange={(v) => setNewJob({ ...newJob, type: v })}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="FULL_TIME">Full Time</SelectItem><SelectItem value="PART_TIME">Part Time</SelectItem><SelectItem value="INTERNSHIP">Internship</SelectItem><SelectItem value="CONTRACT">Contract</SelectItem></SelectContent></Select></div>
                  <div className="space-y-2"><Label htmlFor="location">Location</Label><Input id="location" value={newJob.location} onChange={(e) => setNewJob({ ...newJob, location: e.target.value })} /></div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2"><Label htmlFor="salary">Salary</Label><Input id="salary" placeholder="$80k - $120k" value={newJob.salary} onChange={(e) => setNewJob({ ...newJob, salary: e.target.value })} /></div>
                  <div className="space-y-2"><Label htmlFor="exp">Min Experience (years)</Label><Input id="exp" type="number" value={newJob.experience_min} onChange={(e) => setNewJob({ ...newJob, experience_min: e.target.value })} /></div>
                </div>
                <div className="space-y-2"><Label htmlFor="skills">Skills (comma-separated)</Label><Input id="skills" placeholder="React, TypeScript, AWS" value={newJob.skills} onChange={(e) => setNewJob({ ...newJob, skills: e.target.value })} /></div>
                <div className="space-y-2"><Label htmlFor="deadline">Application Deadline</Label><Input id="deadline" type="date" value={newJob.deadline} onChange={(e) => setNewJob({ ...newJob, deadline: e.target.value })} /></div>
                <DialogFooter><Button type="submit">Post Job</Button></DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        )}
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <Input placeholder="Search jobs by title or location..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" />
        </div>
        <Select value={typeFilter} onValueChange={setTypeFilter}>
          <SelectTrigger className="w-full sm:w-44"><SelectValue placeholder="Job Type" /></SelectTrigger>
          <SelectContent><SelectItem value="all">All Types</SelectItem><SelectItem value="FULL_TIME">Full Time</SelectItem><SelectItem value="PART_TIME">Part Time</SelectItem><SelectItem value="INTERNSHIP">Internship</SelectItem><SelectItem value="CONTRACT">Contract</SelectItem></SelectContent>
        </Select>
      </div>

      {loading ? (
        <div className="space-y-4">{Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-32 rounded-xl" />)}</div>
      ) : jobs.length === 0 ? (
        <Card className="glass-card"><CardContent className="py-12 text-center text-slate-500">No jobs found</CardContent></Card>
      ) : (
        <div className="space-y-4">
          {jobs.map((job) => (
            <Card key={job.id} className="glass-card hover:shadow-lg transition-all">
              <CardContent className="p-5">
                <div className="flex flex-col sm:flex-row sm:items-start gap-4">
                  <div className="w-12 h-12 rounded-xl bg-sky-500/10 flex items-center justify-center shrink-0">
                    <Briefcase className="w-6 h-6 text-sky-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="font-semibold text-lg">{job.title}</h3>
                        <p className="text-sm text-slate-500 flex items-center gap-1.5">
                          <Building2 className="w-3.5 h-3.5" /> {job.company?.name ?? 'Direct Hire'}
                        </p>
                      </div>
                      <Badge variant="secondary" className="text-xs">{job.type.replace('_', ' ')}</Badge>
                    </div>
                    {job.description && <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 line-clamp-2">{job.description}</p>}
                    <div className="mt-3 flex flex-wrap gap-4 text-sm text-slate-500">
                      {job.location && <span className="flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5" /> {job.location}</span>}
                      {job.salary && <span className="flex items-center gap-1.5"><DollarSign className="w-3.5 h-3.5" /> {job.salary}</span>}
                      {job.application_deadline && <span className="flex items-center gap-1.5"><Calendar className="w-3.5 h-3.5" /> Due {new Date(job.application_deadline).toLocaleDateString()}</span>}
                    </div>
                    {job.skills_required && job.skills_required.length > 0 && (
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {job.skills_required.map((s, i) => <Badge key={i} variant="outline" className="text-xs">{s}</Badge>)}
                      </div>
                    )}
                  </div>
                  <div className="shrink-0">
                    {profile && (profile.role === 'STUDENT' || profile.role === 'ALUMNI') && (
                      <Button
                        size="sm"
                        variant={appliedJobs.has(job.id) ? 'secondary' : 'default'}
                        disabled={appliedJobs.has(job.id)}
                        onClick={() => handleApply(job.id)}
                      >
                        {appliedJobs.has(job.id) ? 'Applied' : 'Apply Now'}
                      </Button>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
