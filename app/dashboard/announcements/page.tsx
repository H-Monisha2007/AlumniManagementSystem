'use client';

import { useEffect, useState, useCallback } from 'react';
import { Megaphone, Plus, Trash2, Pin } from 'lucide-react';
import { supabase } from '@/lib/supabase/client';
import { useAuth } from '@/lib/auth/context';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import type { Announcement } from '@/types/database';
import { toast } from 'sonner';

export default function AnnouncementsPage() {
  const { profile } = useAuth();
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [newAnn, setNewAnn] = useState({ title: '', body: '', audience: 'ALL' });

  const fetchAnnouncements = useCallback(async () => {
    setLoading(true);
    const { data } = await supabase.from('announcements').select('*, created_by_profile:profiles!announcements_created_by_fkey(full_name)').order('created_at', { ascending: false }).limit(30);
    setAnnouncements((data ?? []) as unknown as Announcement[]);
    setLoading(false);
  }, []);

  useEffect(() => { fetchAnnouncements(); }, [fetchAnnouncements]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;
    const { error } = await supabase.from('announcements').insert({
      title: newAnn.title,
      body: newAnn.body,
      audience: newAnn.audience,
      created_by: profile.id,
    });
    if (error) { toast.error(error.message); } else {
      toast.success('Announcement posted!');
      setDialogOpen(false);
      setNewAnn({ title: '', body: '', audience: 'ALL' });
      fetchAnnouncements();
    }
  };

  const handleDelete = async (id: string) => {
    const { error } = await supabase.from('announcements').delete().eq('id', id);
    if (error) { toast.error(error.message); } else { toast.success('Announcement deleted'); fetchAnnouncements(); }
  };

  const canPost = profile && ['SUPER_ADMIN', 'ADMIN', 'FACULTY', 'PLACEMENT_OFFICER'].includes(profile.role);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Announcements</h1>
          <p className="text-slate-500 mt-1">Stay updated with the latest news and notices</p>
        </div>
        {canPost && (
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild><Button className="gap-2"><Plus className="w-4 h-4" /> Post Announcement</Button></DialogTrigger>
            <DialogContent className="max-w-lg">
              <DialogHeader><DialogTitle>New Announcement</DialogTitle><DialogDescription>Share an update with the community</DialogDescription></DialogHeader>
              <form onSubmit={handleCreate} className="space-y-4">
                <div className="space-y-2"><Label htmlFor="title">Title</Label><Input id="title" value={newAnn.title} onChange={(e) => setNewAnn({ ...newAnn, title: e.target.value })} required /></div>
                <div className="space-y-2"><Label htmlFor="body">Body</Label><Textarea id="body" value={newAnn.body} onChange={(e) => setNewAnn({ ...newAnn, body: e.target.value })} rows={4} required /></div>
                <div className="space-y-2"><Label>Audience</Label><Select value={newAnn.audience} onValueChange={(v) => setNewAnn({ ...newAnn, audience: v })}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="ALL">Everyone</SelectItem><SelectItem value="ALUMNI">Alumni</SelectItem><SelectItem value="STUDENT">Students</SelectItem><SelectItem value="FACULTY">Faculty</SelectItem></SelectContent></Select></div>
                <DialogFooter><Button type="submit">Post</Button></DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        )}
      </div>

      {loading ? (
        <div className="space-y-3">{Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-28 rounded-xl" />)}</div>
      ) : announcements.length === 0 ? (
        <Card className="glass-card"><CardContent className="py-12 text-center text-slate-500">
          <Megaphone className="w-10 h-10 mx-auto mb-3 opacity-40" />
          No announcements yet
        </CardContent></Card>
      ) : (
        <div className="space-y-4">
          {announcements.map((a) => (
            <Card key={a.id} className="glass-card hover:shadow-md transition-all">
              <CardContent className="p-5">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-lg bg-sky-500/10 flex items-center justify-center shrink-0">
                    <Megaphone className="w-5 h-5 text-sky-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-semibold">{a.title}</h3>
                      <div className="flex items-center gap-2 shrink-0">
                        <Badge variant="outline" className="text-xs">{a.audience}</Badge>
                        {canPost && <button onClick={() => handleDelete(a.id)} className="text-slate-300 hover:text-red-500"><Trash2 className="w-4 h-4" /></button>}
                      </div>
                    </div>
                    <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">{a.body}</p>
                    <div className="mt-3 flex items-center gap-2 text-xs text-slate-400">
                      <Avatar className="w-5 h-5"><AvatarFallback className="text-xs bg-slate-200 dark:bg-slate-700">{a.created_by_profile?.full_name?.split(' ').map(n => n[0]).join('').slice(0, 2) ?? '?'}</AvatarFallback></Avatar>
                      <span>{a.created_by_profile?.full_name ?? 'Admin'} • {new Date(a.created_at).toLocaleDateString()}</span>
                    </div>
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
