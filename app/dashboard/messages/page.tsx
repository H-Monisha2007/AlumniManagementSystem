'use client';

import { useEffect, useState, useCallback, useRef } from 'react';
import { useSearchParams } from 'next/navigation';
import { Send, MessageSquare, Search } from 'lucide-react';
import { supabase } from '@/lib/supabase/client';
import { useAuth } from '@/lib/auth/context';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { ScrollArea } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';
import type { Message, Profile } from '@/types/database';
import { toast } from 'sonner';

export default function MessagesPage() {
  const { profile } = useAuth();
  const searchParams = useSearchParams();
  const initialTo = searchParams.get('to');
  const [contacts, setContacts] = useState<Profile[]>([]);
  const [selectedContact, setSelectedContact] = useState<Profile | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const fetchContacts = useCallback(async () => {
    if (!profile) return;
    const { data: sentMsgs } = await supabase.from('messages').select('receiver_id').eq('sender_id', profile.id);
    const { data: receivedMsgs } = await supabase.from('messages').select('sender_id').eq('receiver_id', profile.id);
    const contactIds = new Set<string>();
    (sentMsgs ?? []).forEach(m => contactIds.add(m.receiver_id));
    (receivedMsgs ?? []).forEach(m => contactIds.add(m.sender_id));
    let allProfiles: Profile[] = [];
    if (search) {
      const { data } = await supabase.from('profiles').select('*').or(`full_name.ilike.%${search}%,email.ilike.%${search}%`).neq('id', profile.id).limit(20);
      allProfiles = (data ?? []) as Profile[];
    } else {
      if (contactIds.size > 0) {
        const { data } = await supabase.from('profiles').select('*').in('id', Array.from(contactIds));
        allProfiles = (data ?? []) as Profile[];
      } else {
        const { data } = await supabase.from('profiles').select('*').neq('id', profile.id).limit(20);
        allProfiles = (data ?? []) as Profile[];
      }
    }
    setContacts(allProfiles);
    setLoading(false);
    if (initialTo && !selectedContact) {
      const c = allProfiles.find(p => p.id === initialTo);
      if (c) setSelectedContact(c);
    }
  }, [profile, search, initialTo, selectedContact]);

  const fetchMessages = useCallback(async () => {
    if (!profile || !selectedContact) return;
    const { data } = await supabase
      .from('messages')
      .select('*')
      .or(`and(sender_id.eq.${profile.id},receiver_id.eq.${selectedContact.id}),and(sender_id.eq.${selectedContact.id},receiver_id.eq.${profile.id})`)
      .order('created_at', { ascending: true });
    setMessages((data ?? []) as Message[]);
    setTimeout(() => messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }), 100);
  }, [profile, selectedContact]);

  useEffect(() => { fetchContacts(); }, [fetchContacts]);
  useEffect(() => { fetchMessages(); }, [fetchMessages]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile || !selectedContact || !newMessage.trim()) return;
    const { data, error } = await supabase.from('messages').insert({
      sender_id: profile.id,
      receiver_id: selectedContact.id,
      content: newMessage.trim(),
    }).select('*').single();
    if (error) { toast.error(error.message); return; }
    setMessages(prev => [...prev, data as Message]);
    setNewMessage('');
  };

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold">Messages</h1>
        <p className="text-slate-500 mt-1">Connect with your network through direct messages</p>
      </div>

      <Card className="glass-card overflow-hidden h-[calc(100vh-220px)] min-h-[500px]">
        <div className="flex h-full">
          {/* Contacts sidebar */}
          <div className="w-72 border-r border-slate-200 dark:border-slate-800 flex flex-col shrink-0">
            <div className="p-3 border-b border-slate-200 dark:border-slate-800">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <Input placeholder="Search people..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9 h-9" />
              </div>
            </div>
            <ScrollArea className="flex-1 scrollbar-thin">
              {loading ? (
                <div className="p-3 space-y-2">{Array.from({ length: 5 }).map((_, i) => <div key={i} className="h-14 rounded-lg bg-slate-200/50 animate-pulse" />)}</div>
              ) : contacts.length === 0 ? (
                <p className="p-4 text-sm text-slate-500 text-center">No contacts found</p>
              ) : (
                contacts.map((c) => (
                  <button
                    key={c.id}
                    onClick={() => setSelectedContact(c)}
                    className={cn(
                      "w-full flex items-center gap-3 p-3 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors text-left",
                      selectedContact?.id === c.id && "bg-sky-50 dark:bg-sky-900/20"
                    )}
                  >
                    <Avatar className="w-10 h-10 shrink-0"><AvatarFallback className="bg-sky-500/10 text-sky-700 dark:text-sky-300 text-xs">{c.full_name.split(' ').map(n => n[0]).join('').slice(0, 2)}</AvatarFallback></Avatar>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{c.full_name}</p>
                      <p className="text-xs text-slate-500 truncate">{c.current_designation ?? c.email}</p>
                    </div>
                  </button>
                ))
              )}
            </ScrollArea>
          </div>

          {/* Chat area */}
          <div className="flex-1 flex flex-col min-w-0">
            {selectedContact ? (
              <>
                <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center gap-3">
                  <Avatar className="w-10 h-10"><AvatarFallback className="bg-sky-500/10 text-sky-700 dark:text-sky-300 text-xs">{selectedContact.full_name.split(' ').map(n => n[0]).join('').slice(0, 2)}</AvatarFallback></Avatar>
                  <div><p className="font-medium">{selectedContact.full_name}</p><p className="text-xs text-slate-500">{selectedContact.email}</p></div>
                </div>
                <ScrollArea className="flex-1 p-4 scrollbar-thin">
                  <div className="space-y-3">
                    {messages.length === 0 && <p className="text-center text-sm text-slate-500 py-8">No messages yet. Start the conversation!</p>}
                    {messages.map((m) => {
                      const isOwn = m.sender_id === profile?.id;
                      return (
                        <div key={m.id} className={cn("flex", isOwn ? "justify-end" : "justify-start")}>
                          <div className={cn(
                            "max-w-[70%] px-4 py-2 rounded-2xl text-sm",
                            isOwn ? "bg-sky-500 text-white rounded-br-md" : "bg-slate-100 dark:bg-slate-800 rounded-bl-md"
                          )}>
                            {m.content}
                            <p className={cn("text-xs mt-1", isOwn ? "text-sky-100" : "text-slate-400")}>
                              {new Date(m.created_at).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                    <div ref={messagesEndRef} />
                  </div>
                </ScrollArea>
                <form onSubmit={handleSend} className="p-4 border-t border-slate-200 dark:border-slate-800 flex gap-2">
                  <Input placeholder="Type a message..." value={newMessage} onChange={(e) => setNewMessage(e.target.value)} className="flex-1" />
                  <Button type="submit" size="icon" disabled={!newMessage.trim()}><Send className="w-4 h-4" /></Button>
                </form>
              </>
            ) : (
              <div className="flex-1 flex items-center justify-center text-slate-400">
                <div className="text-center">
                  <MessageSquare className="w-12 h-12 mx-auto mb-3 opacity-50" />
                  <p>Select a contact to start messaging</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </Card>
    </div>
  );
}
