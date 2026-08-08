'use client';

import { useEffect, useState, useCallback } from 'react';
import { Award, Plus, Building2, Trash2 } from 'lucide-react';
import { supabase } from '@/lib/supabase/client';
import { useAuth } from '@/lib/auth/context';
import { canManagePlacements } from '@/lib/roles';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import type { Placement, Profile, Company } from '@/types/database';
import { toast } from 'sonner';

export default function PlacementsPage() {
  const { profile } = useAuth();
  const [placements, setPlacements] = useState<Placement[]>([]);
  const [students, setStudents] = useState<Profile[]>([]);
  const [companies, setCompanies] = useState<Company[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [newPlacement, setNewPlacement] = useState({ student_id: '', company_id: '', job_title: '', package: '', placement_date: '', placement_type: 'CAMPUS' });

  const fetchPlacements = useCallback(async () => {
    setLoading(true);
    const { data } = await supabase.from('placements').select('*, student:profiles!placements_student_id_fkey(*), company:companies(*)').order('created_at', { ascending: false });
    setPlacements((data ?? []) as Placement[]);
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchPlacements();
    (async () => {
      const [studentsRes, companiesRes] = await Promise.all([
        supabase.from('profiles').select('*').eq('role', 'STUDENT').order('full_name'),
        supabase.from('companies').select('*').order('name'),
      ]);
      setStudents((studentsRes.data ?? []) as Profile[]);
      setCompanies((companiesRes.data ?? []) as Company[]);
    })();
  }, [fetchPlacements]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;
    const { error } = await supabase.from('placements').insert({
      student_id: newPlacement.student_id,
      company_id: newPlacement.company_id || null,
      job_title: newPlacement.job_title,
      package: newPlacement.package ? Number(newPlacement.package) : null,
      placement_date: newPlacement.placement_date || null,
      placement_type: newPlacement.placement_type,
      created_by: profile.id,
    });
    if (error) {
      toast.error(error.message);
    } else {
      toast.success('Placement recorded!');
      setDialogOpen(false);
      setNewPlacement({ student_id: '', company_id: '', job_title: '', package: '', placement_date: '', placement_type: 'CAMPUS' });
      fetchPlacements();
    }
  };

  const handleDelete = async (id: string) => {
    const { error } = await supabase.from('placements').delete().eq('id', id);
    if (error) { toast.error(error.message); } else { toast.success('Placement deleted'); fetchPlacements(); }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Placements</h1>
          <p className="text-slate-500 mt-1">Track student placements and hiring statistics</p>
        </div>
        {profile && canManagePlacements(profile.role) && (
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild><Button className="gap-2"><Plus className="w-4 h-4" /> Add Placement</Button></DialogTrigger>
            <DialogContent className="max-w-lg">
              <DialogHeader><DialogTitle>Record a Placement</DialogTitle><DialogDescription>Add a new placement record</DialogDescription></DialogHeader>
              <form onSubmit={handleCreate} className="space-y-4">
                <div className="space-y-2"><Label>Student</Label><Select value={newPlacement.student_id} onValueChange={(v) => setNewPlacement({ ...newPlacement, student_id: v })} required><SelectTrigger><SelectValue placeholder="Select student" /></SelectTrigger><SelectContent>{students.map(s => <SelectItem key={s.id} value={s.id}>{s.full_name}</SelectItem>)}</SelectContent></Select></div>
                <div className="space-y-2"><Label>Company</Label><Select value={newPlacement.company_id} onValueChange={(v) => setNewPlacement({ ...newPlacement, company_id: v })}><SelectTrigger><SelectValue placeholder="Select company (optional)" /></SelectTrigger><SelectContent>{companies.map(c => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}</SelectContent></Select></div>
                <div className="space-y-2"><Label htmlFor="job_title">Job Title</Label><Input id="job_title" value={newPlacement.job_title} onChange={(e) => setNewPlacement({ ...newPlacement, job_title: e.target.value })} required /></div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2"><Label htmlFor="package">Package (in $k)</Label><Input id="package" type="number" placeholder="85" value={newPlacement.package} onChange={(e) => setNewPlacement({ ...newPlacement, package: e.target.value })} /></div>
                  <div className="space-y-2"><Label htmlFor="date">Placement Date</Label><Input id="date" type="date" value={newPlacement.placement_date} onChange={(e) => setNewPlacement({ ...newPlacement, placement_date: e.target.value })} /></div>
                </div>
                <div className="space-y-2"><Label>Type</Label><Select value={newPlacement.placement_type} onValueChange={(v) => setNewPlacement({ ...newPlacement, placement_type: v })}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="CAMPUS">Campus</SelectItem><SelectItem value="OFF_CAMPUS">Off Campus</SelectItem><SelectItem value="INTERNSHIP">Internship</SelectItem></SelectContent></Select></div>
                <DialogFooter><Button type="submit">Save Placement</Button></DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        )}
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">{Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-40 rounded-xl" />)}</div>
      ) : placements.length === 0 ? (
        <Card className="glass-card"><CardContent className="py-12 text-center text-slate-500">No placements recorded yet</CardContent></Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {placements.map((p) => (
            <Card key={p.id} className="glass-card hover:shadow-lg transition-all">
              <CardContent className="p-5">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <Avatar className="w-12 h-12"><AvatarFallback className="bg-amber-500/10 text-amber-700 dark:text-amber-300">{p.student?.full_name?.split(' ').map(n => n[0]).join('').slice(0, 2)}</AvatarFallback></Avatar>
                    <div><p className="font-semibold">{p.student?.full_name}</p><p className="text-sm text-slate-500">{p.job_title}</p></div>
                  </div>
                  {profile && canManagePlacements(profile.role) && (
                    <button onClick={() => handleDelete(p.id)} className="text-slate-300 hover:text-red-500"><Trash2 className="w-4 h-4" /></button>
                  )}
                </div>
                <div className="mt-4 flex items-center justify-between">
                  <div className="flex items-center gap-2 text-sm text-slate-500">
                    <Building2 className="w-4 h-4" /> {p.company?.name ?? 'N/A'}
                  </div>
                  {p.package && <Badge variant="secondary" className="text-sm">${p.package}k</Badge>}
                </div>
                <div className="mt-3 flex items-center justify-between text-xs text-slate-400">
                  <span>{p.placement_type?.replace('_', ' ')}</span>
                  {p.placement_date && <span>{new Date(p.placement_date).toLocaleDateString()}</span>}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
