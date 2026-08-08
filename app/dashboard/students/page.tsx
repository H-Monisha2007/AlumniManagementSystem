'use client';

import { useEffect, useState, useCallback } from 'react';
import { Search, MapPin, GraduationCap, Star, MessageSquare } from 'lucide-react';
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

export default function StudentDirectoryPage() {
  const { profile } = useAuth();
  const [students, setStudents] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState('all');
  const [bookmarks, setBookmarks] = useState<Set<string>>(new Set());

  const fetchStudents = useCallback(async () => {
    setLoading(true);
    let query = supabase.from('profiles').select('*').eq('role', 'STUDENT').order('full_name');
    if (search) {
      query = query.or(`full_name.ilike.%${search}%,department.ilike.%${search}%,location.ilike.%${search}%`);
    }
    if (deptFilter !== 'all') query = query.eq('department', deptFilter);
    const { data } = await query.limit(50);
    setStudents((data ?? []) as Profile[]);
    setLoading(false);
  }, [search, deptFilter]);

  useEffect(() => { fetchStudents(); }, [fetchStudents]);

  useEffect(() => {
    if (!profile) return;
    (async () => {
      const { data } = await supabase.from('bookmarks').select('target_id').eq('user_id', profile.id).eq('target_type', 'STUDENT');
      setBookmarks(new Set((data ?? []).map(b => b.target_id)));
    })();
  }, [profile]);

  const toggleBookmark = async (studentId: string) => {
    if (!profile) return;
    if (bookmarks.has(studentId)) {
      await supabase.from('bookmarks').delete().eq('user_id', profile.id).eq('target_id', studentId);
      setBookmarks(prev => { const next = new Set(prev); next.delete(studentId); return next; });
      toast.success('Removed from bookmarks');
    } else {
      await supabase.from('bookmarks').insert({ user_id: profile.id, target_id: studentId, target_type: 'STUDENT' });
      setBookmarks(prev => new Set(prev).add(studentId));
      toast.success('Added to bookmarks');
    }
  };

  const departments = ['Computer Science', 'Mechanical Engineering', 'Electrical Engineering', 'Civil Engineering', 'Business Administration', 'Arts & Humanities'];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Student Directory</h1>
        <p className="text-slate-500 mt-1">Browse and connect with students</p>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <Input placeholder="Search by name, department, location..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" />
        </div>
        <Select value={deptFilter} onValueChange={setDeptFilter}>
          <SelectTrigger className="w-full sm:w-48"><SelectValue placeholder="Department" /></SelectTrigger>
          <SelectContent><SelectItem value="all">All Departments</SelectItem>{departments.map(d => <SelectItem key={d} value={d}>{d}</SelectItem>)}</SelectContent>
        </Select>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">{Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-44 rounded-xl" />)}</div>
      ) : students.length === 0 ? (
        <Card className="glass-card"><CardContent className="py-12 text-center text-slate-500">No students found</CardContent></Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {students.map((s) => (
            <Card key={s.id} className="glass-card hover:shadow-lg transition-all hover:-translate-y-1">
              <CardContent className="p-5">
                <div className="flex items-start gap-3">
                  <Avatar className="w-14 h-14 border-2 border-green-500/20">
                    <AvatarFallback className="bg-green-500/10 text-green-700 dark:text-green-300 font-medium">
                      {s.full_name.split(' ').map(n => n[0]).join('').slice(0, 2)}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold truncate">{s.full_name}</p>
                    {s.degree && <p className="text-sm text-slate-500 truncate">{s.degree}</p>}
                  </div>
                  <button onClick={() => toggleBookmark(s.id)} className="text-slate-300 hover:text-amber-400 transition-colors">
                    <Star className={`w-5 h-5 ${bookmarks.has(s.id) ? 'fill-amber-400 text-amber-400' : ''}`} />
                  </button>
                </div>
                <div className="mt-4 space-y-2 text-sm text-slate-600 dark:text-slate-400">
                  {s.batch_year && <div className="flex items-center gap-2"><GraduationCap className="w-4 h-4 text-slate-400" /> Batch of {s.batch_year}</div>}
                  {s.department && <div className="flex items-center gap-2"><GraduationCap className="w-4 h-4 text-slate-400" /> {s.department}</div>}
                  {s.location && <div className="flex items-center gap-2"><MapPin className="w-4 h-4 text-slate-400" /> {s.location}</div>}
                </div>
                <div className="mt-4 flex gap-2">
                  <Button size="sm" variant="outline" className="flex-1 gap-1.5" onClick={() => window.location.href = `/dashboard/messages?to=${s.id}`}>
                    <MessageSquare className="w-3.5 h-3.5" /> Message
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
