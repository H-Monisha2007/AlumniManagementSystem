'use client';

import { useEffect, useState, useCallback } from 'react';
import { HeartHandshake, Plus, Calendar, CheckCircle, XCircle, Clock } from 'lucide-react';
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
import type { MentorshipSession, Profile } from '@/types/database';
import { toast } from 'sonner';

export default function MentorshipPage() {
  const { profile } = useAuth();
  const [sessions, setSessions] = useState<MentorshipSession[]>([]);
  const [mentors, setMentors] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [newSession, setNewSession] = useState({ mentor_id: '', topic: '', description: '', scheduled_at: '' });

  const fetchSessions = useCallback(async () => {
    if (!profile) return;
    setLoading(true);
    const { data } = await supabase
      .from('mentorship_sessions')
      .select('*, mentor:profiles!mentorship_sessions_mentor_id_fkey(*), student:profiles!mentorship_sessions_student_id_fkey(*)')
      .or(`mentor_id.eq.${profile.id},student_id.eq.${profile.id}`)
      .order('created_at', { ascending: false });
    setSessions((data ?? []) as MentorshipSession[]);
    setLoading(false);
  }, [profile]);

  const fetchMentors = useCallback(async () => {
    const { data } = await supabase.from('profiles').select('*').eq('role', 'ALUMNI').order('full_name');
    setMentors((data ?? []) as Profile[]);
  }, []);

  useEffect(() => { fetchSessions(); fetchMentors(); }, [fetchSessions, fetchMentors]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;
    const { error } = await supabase.from('mentorship_sessions').insert({
      mentor_id: newSession.mentor_id,
      student_id: profile.id,
      topic: newSession.topic,
      description: newSession.description || null,
      scheduled_at: new Date(newSession.scheduled_at).toISOString(),
      status: 'REQUESTED',
    });
    if (error) { toast.error(error.message); } else {
      toast.success('Mentorship session requested!');
      setDialogOpen(false);
      setNewSession({ mentor_id: '', topic: '', description: '', scheduled_at: '' });
      fetchSessions();
    }
  };

  const updateStatus = async (id: string, status: string) => {
    const { error } = await supabase.from('mentorship_sessions').update({ status }).eq('id', id);
    if (error) { toast.error(error.message); } else { toast.success(`Session ${status.toLowerCase()}`); fetchSessions(); }
  };

  const isMentor = (s: MentorshipSession) => profile?.id === s.mentor_id;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Mentorship</h1>
          <p className="text-slate-500 mt-1">Book sessions with alumni mentors or manage your sessions</p>
        </div>
        {profile && (profile.role === 'STUDENT' || profile.role === 'ALUMNI') && (
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild><Button className="gap-2"><Plus className="w-4 h-4" /> Book a Session</Button></DialogTrigger>
            <DialogContent className="max-w-lg">
              <DialogHeader><DialogTitle>Book a Mentorship Session</DialogTitle><DialogDescription>Request a session with an alumni mentor</DialogDescription></DialogHeader>
              <form onSubmit={handleCreate} className="space-y-4">
                <div className="space-y-2"><Label>Mentor</Label><Select value={newSession.mentor_id} onValueChange={(v) => setNewSession({ ...newSession, mentor_id: v })} required><SelectTrigger><SelectValue placeholder="Select a mentor" /></SelectTrigger><SelectContent>{mentors.map(m => <SelectItem key={m.id} value={m.id}>{m.full_name} {m.current_designation ? `— ${m.current_designation}` : ''}</SelectItem>)}</SelectContent></Select></div>
                <div className="space-y-2"><Label htmlFor="topic">Topic</Label><Input id="topic" placeholder="Career guidance, resume review..." value={newSession.topic} onChange={(e) => setNewSession({ ...newSession, topic: e.target.value })} required /></div>
                <div className="space-y-2"><Label htmlFor="desc">Description</Label><Textarea id="desc" value={newSession.description} onChange={(e) => setNewSession({ ...newSession, description: e.target.value })} rows={3} /></div>
                <div className="space-y-2"><Label htmlFor="date">Date & Time</Label><Input id="date" type="datetime-local" value={newSession.scheduled_at} onChange={(e) => setNewSession({ ...newSession, scheduled_at: e.target.value })} required /></div>
                <DialogFooter><Button type="submit">Request Session</Button></DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        )}
      </div>

      {loading ? (
        <div className="space-y-4">{Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-28 rounded-xl" />)}</div>
      ) : sessions.length === 0 ? (
        <Card className="glass-card"><CardContent className="py-12 text-center text-slate-500">No mentorship sessions yet</CardContent></Card>
      ) : (
        <div className="space-y-4">
          {sessions.map((s) => {
            const other = isMentor(s) ? s.student : s.mentor;
            const StatusIcon = s.status === 'ACCEPTED' ? CheckCircle : s.status === 'DECLINED' ? XCircle : Clock;
            return (
              <Card key={s.id} className="glass-card hover:shadow-lg transition-all">
                <CardContent className="p-5">
                  <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                    <Avatar className="w-12 h-12"><AvatarFallback className="bg-purple-500/10 text-purple-700 dark:text-purple-300">{other?.full_name?.split(' ').map(n => n[0]).join('').slice(0, 2)}</AvatarFallback></Avatar>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold">{s.topic}</h3>
                      <p className="text-sm text-slate-500">{isMentor(s) ? 'Student' : 'Mentor'}: {other?.full_name}</p>
                      {s.description && <p className="text-sm text-slate-600 dark:text-slate-400 mt-1 line-clamp-2">{s.description}</p>}
                      <div className="mt-2 flex items-center gap-3 text-sm text-slate-500">
                        <span className="flex items-center gap-1.5"><Calendar className="w-3.5 h-3.5" /> {new Date(s.scheduled_at).toLocaleString()}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <Badge variant="outline" className="text-xs"><StatusIcon className="w-3 h-3 mr-1" /> {s.status}</Badge>
                      {isMentor(s) && s.status === 'REQUESTED' && (
                        <div className="flex gap-1.5">
                          <Button size="sm" variant="outline" className="text-green-600" onClick={() => updateStatus(s.id, 'ACCEPTED')}><CheckCircle className="w-3.5 h-3.5" /></Button>
                          <Button size="sm" variant="outline" className="text-red-600" onClick={() => updateStatus(s.id, 'DECLINED')}><XCircle className="w-3.5 h-3.5" /></Button>
                        </div>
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
