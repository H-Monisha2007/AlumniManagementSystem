'use client';

import { useEffect, useState, useCallback } from 'react';
import { Star, MapPin, Briefcase, GraduationCap, Trash2 } from 'lucide-react';
import { supabase } from '@/lib/supabase/client';
import { useAuth } from '@/lib/auth/context';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Skeleton } from '@/components/ui/skeleton';
import type { Profile, Bookmark } from '@/types/database';
import { toast } from 'sonner';

export default function BookmarksPage() {
  const { profile } = useAuth();
  const [bookmarks, setBookmarks] = useState<(Bookmark & { target?: Profile })[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchBookmarks = useCallback(async () => {
    if (!profile) return;
    setLoading(true);
    const { data } = await supabase.from('bookmarks').select('*, target:profiles!bookmarks_target_id_fkey(*)').eq('user_id', profile.id).order('created_at', { ascending: false });
    setBookmarks((data ?? []) as (Bookmark & { target?: Profile })[]);
    setLoading(false);
  }, [profile]);

  useEffect(() => { fetchBookmarks(); }, [fetchBookmarks]);

  const removeBookmark = async (id: string) => {
    const { error } = await supabase.from('bookmarks').delete().eq('id', id);
    if (error) { toast.error(error.message); } else { toast.success('Removed'); fetchBookmarks(); }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Bookmarks</h1>
        <p className="text-slate-500 mt-1">Your saved alumni and students</p>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">{Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-40 rounded-xl" />)}</div>
      ) : bookmarks.length === 0 ? (
        <Card className="glass-card"><CardContent className="py-12 text-center text-slate-500">
          <Star className="w-10 h-10 mx-auto mb-3 opacity-40" />
          No bookmarks yet. Star alumni or students to save them here.
        </CardContent></Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {bookmarks.map((b) => (
            <Card key={b.id} className="glass-card hover:shadow-lg transition-all">
              <CardContent className="p-5">
                <div className="flex items-start gap-3">
                  <Avatar className="w-12 h-12"><AvatarFallback className="bg-sky-500/10 text-sky-700 dark:text-sky-300">{b.target?.full_name?.split(' ').map(n => n[0]).join('').slice(0, 2)}</AvatarFallback></Avatar>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold truncate">{b.target?.full_name}</p>
                    {b.target?.current_designation && <p className="text-sm text-slate-500 truncate">{b.target.current_designation}</p>}
                  </div>
                  <button onClick={() => removeBookmark(b.id)} className="text-slate-300 hover:text-red-500"><Trash2 className="w-4 h-4" /></button>
                </div>
                <div className="mt-3 space-y-1.5 text-sm text-slate-600 dark:text-slate-400">
                  {b.target?.batch_year && <div className="flex items-center gap-2"><GraduationCap className="w-4 h-4 text-slate-400" /> Batch of {b.target.batch_year}</div>}
                  {b.target?.department && <div className="flex items-center gap-2"><Briefcase className="w-4 h-4 text-slate-400" /> {b.target.department}</div>}
                  {b.target?.location && <div className="flex items-center gap-2"><MapPin className="w-4 h-4 text-slate-400" /> {b.target.location}</div>}
                </div>
                <Badge variant="outline" className="mt-3 text-xs">{b.target_type}</Badge>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
