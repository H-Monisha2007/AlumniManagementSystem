'use client';

import { useEffect, useState, useCallback } from 'react';
import { useSearchParams } from 'next/navigation';
import { Search, MapPin, Briefcase, GraduationCap, Star, MessageSquare } from 'lucide-react';
import { supabase } from '@/lib/supabase/client';
import { useAuth } from '@/lib/auth/context';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import type { Profile } from '@/types/database';
import { toast } from 'sonner';

export default function AlumniDirectoryPage() {
  const { profile } = useAuth();
  const searchParams = useSearchParams();
  const [alumni, setAlumni] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState(searchParams.get('q') ?? '');
  const [deptFilter, setDeptFilter] = useState('all');
  const [batchFilter, setBatchFilter] = useState('all');
  const [bookmarks, setBookmarks] = useState<Set<string>>(new Set());

  const fetchAlumni = useCallback(async () => {
    setLoading(true);
    let query = supabase.from('profiles').select('*').eq('role', 'ALUMNI').order('full_name');
    if (search) {
      query = query.or(`full_name.ilike.%${search}%,current_company.ilike.%${search}%,current_designation.ilike.%${search}%,location.ilike.%${search}%`);
    }
    if (deptFilter !== 'all') query = query.eq('department', deptFilter);
    if (batchFilter !== 'all') query = query.eq('batch_year', Number(batchFilter));
    const { data } = await query.limit(50);
    setAlumni((data ?? []) as Profile[]);
    setLoading(false);
  }, [search, deptFilter, batchFilter]);

  useEffect(() => { fetchAlumni(); }, [fetchAlumni]);

  useEffect(() => {
    if (!profile) return;
    (async () => {
      const { data } = await supabase.from('bookmarks').select('target_id').eq('user_id', profile.id).eq('target_type', 'ALUMNI');
      setBookmarks(new Set((data ?? []).map(b => b.target_id)));
    })();
  }, [profile]);

  const toggleBookmark = async (alumniId: string) => {
    if (!profile) return;
    if (bookmarks.has(alumniId)) {
      await supabase.from('bookmarks').delete().eq('user_id', profile.id).eq('target_id', alumniId);
      setBookmarks(prev => { const next = new Set(prev); next.delete(alumniId); return next; });
      toast.success('Removed from bookmarks');
    } else {
      await supabase.from('bookmarks').insert({ user_id: profile.id, target_id: alumniId, target_type: 'ALUMNI' });
      setBookmarks(prev => new Set(prev).add(alumniId));
      toast.success('Added to bookmarks');
    }
  };

  const departments = ['Computer Science', 'Mechanical Engineering', 'Electrical Engineering', 'Civil Engineering', 'Business Administration', 'Arts & Humanities'];
  const batches = ['2018', '2019', '2020', '2021', '2022', '2023', '2024', '2025'];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Alumni Directory</h1>
        <p className="text-slate-500 mt-1">Search and connect with fellow alumni</p>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <Input placeholder="Search by name, company, designation, location..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" />
        </div>
        <Select value={deptFilter} onValueChange={setDeptFilter}>
          <SelectTrigger className="w-full sm:w-48"><SelectValue placeholder="Department" /></SelectTrigger>
          <SelectContent><SelectItem value="all">All Departments</SelectItem>{departments.map(d => <SelectItem key={d} value={d}>{d}</SelectItem>)}</SelectContent>
        </Select>
        <Select value={batchFilter} onValueChange={setBatchFilter}>
          <SelectTrigger className="w-full sm:w-36"><SelectValue placeholder="Batch" /></SelectTrigger>
          <SelectContent><SelectItem value="all">All Batches</SelectItem>{batches.map(b => <SelectItem key={b} value={b}>{b}</SelectItem>)}</SelectContent>
        </Select>
      </div>

      {/* Results */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">{Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-48 rounded-xl" />)}</div>
      ) : alumni.length === 0 ? (
        <Card className="glass-card"><CardContent className="py-12 text-center text-slate-500">No alumni found matching your criteria</CardContent></Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {alumni.map((a) => (
            <Card key={a.id} className="glass-card hover:shadow-lg transition-all hover:-translate-y-1 group">
              <CardContent className="p-5">
                <div className="flex items-start gap-3">
                  <Avatar className="w-14 h-14 border-2 border-sky-500/20">
                    <AvatarFallback className="bg-sky-500/10 text-sky-700 dark:text-sky-300 font-medium">
                      {a.full_name.split(' ').map(n => n[0]).join('').slice(0, 2)}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold truncate">{a.full_name}</p>
                    {a.current_designation && <p className="text-sm text-slate-500 truncate">{a.current_designation}</p>}
                    {a.current_company && <p className="text-sm text-slate-500 truncate">{a.current_company}</p>}
                  </div>
                  <button onClick={() => toggleBookmark(a.id)} className="text-slate-300 hover:text-amber-400 transition-colors">
                    <Star className={`w-5 h-5 ${bookmarks.has(a.id) ? 'fill-amber-400 text-amber-400' : ''}`} />
                  </button>
                </div>
                <div className="mt-4 space-y-2 text-sm text-slate-600 dark:text-slate-400">
                  {a.batch_year && <div className="flex items-center gap-2"><GraduationCap className="w-4 h-4 text-slate-400" /> Batch of {a.batch_year}</div>}
                  {a.department && <div className="flex items-center gap-2"><Briefcase className="w-4 h-4 text-slate-400" /> {a.department}</div>}
                  {a.location && <div className="flex items-center gap-2"><MapPin className="w-4 h-4 text-slate-400" /> {a.location}</div>}
                </div>
                <div className="mt-4 flex gap-2">
                  <Button size="sm" variant="outline" className="flex-1 gap-1.5" onClick={() => window.location.href = `/dashboard/messages?to=${a.id}`}>
                    <MessageSquare className="w-3.5 h-3.5" /> Message
                  </Button>
                  {a.linkedin_url && (
                    <Button size="sm" variant="outline" asChild>
                      <a href={a.linkedin_url} target="_blank" rel="noopener noreferrer">LinkedIn</a>
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
