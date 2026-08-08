'use client';

import { useEffect, useState, useCallback } from 'react';
import { CalendarDays, MapPin, Users, Plus, Clock, Video, Globe } from 'lucide-react';
import { supabase } from '@/lib/supabase/client';
import { useAuth } from '@/lib/auth/context';
import { canManageEvents } from '@/lib/roles';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import type { Event } from '@/types/database';
import { toast } from 'sonner';

const TYPE_ICONS: Record<string, typeof CalendarDays> = {
  OFFLINE: MapPin,
  ONLINE: Video,
  HYBRID: Globe,
};

export default function EventsPage() {
  const { profile } = useAuth();
  const [events, setEvents] = useState<(Event & { rsvp_count?: number })[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [rsvps, setRsvps] = useState<Map<string, string>>(new Map());
  const [newEvent, setNewEvent] = useState({ title: '', description: '', event_type: 'OFFLINE', event_date: '', location: '', capacity: '' });

  const fetchEvents = useCallback(async () => {
    setLoading(true);
    const { data } = await supabase.from('events').select('*').order('event_date', { ascending: true });
    const eventsList = (data ?? []) as Event[];
    const eventsWithRsvp = await Promise.all(eventsList.map(async (e) => {
      const { count } = await supabase.from('event_rsvps').select('*', { count: 'exact', head: true }).eq('event_id', e.id).eq('status', 'GOING');
      return { ...e, rsvp_count: count ?? 0 };
    }));
    setEvents(eventsWithRsvp);
    setLoading(false);
  }, []);

  const fetchRsvps = useCallback(async () => {
    if (!profile) return;
    const { data } = await supabase.from('event_rsvps').select('*').eq('user_id', profile.id);
    const map = new Map<string, string>();
    (data ?? []).forEach(r => map.set(r.event_id, r.status));
    setRsvps(map);
  }, [profile]);

  useEffect(() => { fetchEvents(); fetchRsvps(); }, [fetchEvents, fetchRsvps]);

  const handleRsvp = async (eventId: string, status: string) => {
    if (!profile) return;
    const existing = rsvps.get(eventId);
    if (existing) {
      const { error } = await supabase.from('event_rsvps').update({ status }).eq('event_id', eventId).eq('user_id', profile.id);
      if (error) { toast.error(error.message); return; }
    } else {
      const { error } = await supabase.from('event_rsvps').insert({ event_id: eventId, user_id: profile.id, status });
      if (error) { toast.error(error.message); return; }
    }
    toast.success(status === 'GOING' ? 'You are going!' : status === 'INTERESTED' ? 'Marked as interested' : 'RSVP updated');
    fetchRsvps();
    fetchEvents();
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;
    const { error } = await supabase.from('events').insert({
      title: newEvent.title,
      description: newEvent.description || null,
      event_type: newEvent.event_type,
      event_date: new Date(newEvent.event_date).toISOString(),
      location: newEvent.location || null,
      capacity: newEvent.capacity ? Number(newEvent.capacity) : null,
      created_by: profile.id,
    });
    if (error) { toast.error(error.message); } else {
      toast.success('Event created!');
      setDialogOpen(false);
      setNewEvent({ title: '', description: '', event_type: 'OFFLINE', event_date: '', location: '', capacity: '' });
      fetchEvents();
    }
  };

  const upcoming = events.filter(e => new Date(e.event_date) > new Date());
  const past = events.filter(e => new Date(e.event_date) <= new Date());

  const renderEvent = (event: Event & { rsvp_count?: number }) => {
    const TypeIcon = TYPE_ICONS[event.event_type] ?? CalendarDays;
    const userRsvp = rsvps.get(event.id);
    return (
      <Card key={event.id} className="glass-card hover:shadow-lg transition-all">
        <CardContent className="p-5">
          <div className="flex items-start gap-4">
            <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-sky-500/10 to-blue-600/10 flex flex-col items-center justify-center shrink-0">
              <span className="text-xs font-bold text-sky-600 uppercase">{new Date(event.event_date).toLocaleDateString(undefined, { month: 'short' })}</span>
              <span className="text-lg font-bold text-sky-700 dark:text-sky-300">{new Date(event.event_date).getDate()}</span>
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between gap-2">
                <h3 className="font-semibold">{event.title}</h3>
                <Badge variant="outline" className="text-xs shrink-0"><TypeIcon className="w-3 h-3 mr-1" />{event.event_type}</Badge>
              </div>
              {event.description && <p className="mt-1 text-sm text-slate-600 dark:text-slate-400 line-clamp-2">{event.description}</p>}
              <div className="mt-3 flex flex-wrap gap-4 text-sm text-slate-500">
                <span className="flex items-center gap-1.5"><Clock className="w-3.5 h-3.5" /> {new Date(event.event_date).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })}</span>
                {event.location && <span className="flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5" /> {event.location}</span>}
                <span className="flex items-center gap-1.5"><Users className="w-3.5 h-3.5" /> {event.rsvp_count ?? 0} attending</span>
              </div>
              <div className="mt-4 flex gap-2">
                <Button size="sm" variant={userRsvp === 'GOING' ? 'default' : 'outline'} onClick={() => handleRsvp(event.id, 'GOING')}>
                  {userRsvp === 'GOING' ? 'Going' : 'I am Going'}
                </Button>
                <Button size="sm" variant={userRsvp === 'INTERESTED' ? 'secondary' : 'outline'} onClick={() => handleRsvp(event.id, 'INTERESTED')}>
                  Interested
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Events</h1>
          <p className="text-slate-500 mt-1">Discover and RSVP to alumni events</p>
        </div>
        {profile && canManageEvents(profile.role) && (
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild><Button className="gap-2"><Plus className="w-4 h-4" /> Create Event</Button></DialogTrigger>
            <DialogContent className="max-w-lg">
              <DialogHeader><DialogTitle>Create an Event</DialogTitle><DialogDescription>Schedule a new event for the community</DialogDescription></DialogHeader>
              <form onSubmit={handleCreate} className="space-y-4">
                <div className="space-y-2"><Label htmlFor="title">Event Title</Label><Input id="title" value={newEvent.title} onChange={(e) => setNewEvent({ ...newEvent, title: e.target.value })} required /></div>
                <div className="space-y-2"><Label htmlFor="desc">Description</Label><Textarea id="desc" value={newEvent.description} onChange={(e) => setNewEvent({ ...newEvent, description: e.target.value })} rows={3} /></div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2"><Label>Type</Label><Select value={newEvent.event_type} onValueChange={(v) => setNewEvent({ ...newEvent, event_type: v })}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="OFFLINE">Offline</SelectItem><SelectItem value="ONLINE">Online</SelectItem><SelectItem value="HYBRID">Hybrid</SelectItem></SelectContent></Select></div>
                  <div className="space-y-2"><Label htmlFor="date">Date & Time</Label><Input id="date" type="datetime-local" value={newEvent.event_date} onChange={(e) => setNewEvent({ ...newEvent, event_date: e.target.value })} required /></div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2"><Label htmlFor="loc">Location</Label><Input id="loc" value={newEvent.location} onChange={(e) => setNewEvent({ ...newEvent, location: e.target.value })} /></div>
                  <div className="space-y-2"><Label htmlFor="cap">Capacity</Label><Input id="cap" type="number" value={newEvent.capacity} onChange={(e) => setNewEvent({ ...newEvent, capacity: e.target.value })} /></div>
                </div>
                <DialogFooter><Button type="submit">Create Event</Button></DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        )}
      </div>

      {loading ? (
        <div className="space-y-4">{Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-32 rounded-xl" />)}</div>
      ) : (
        <>
          {upcoming.length > 0 && (
            <div>
              <h2 className="text-lg font-semibold mb-3">Upcoming Events</h2>
              <div className="space-y-4">{upcoming.map(renderEvent)}</div>
            </div>
          )}
          {past.length > 0 && (
            <div>
              <h2 className="text-lg font-semibold mb-3 text-slate-500">Past Events</h2>
              <div className="space-y-4 opacity-60">{past.slice(0, 5).map(renderEvent)}</div>
            </div>
          )}
          {events.length === 0 && <Card className="glass-card"><CardContent className="py-12 text-center text-slate-500">No events yet</CardContent></Card>}
        </>
      )}
    </div>
  );
}
