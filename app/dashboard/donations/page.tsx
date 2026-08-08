'use client';

import { useEffect, useState, useCallback } from 'react';
import { HandCoins, Plus, TrendingUp, DollarSign, Heart } from 'lucide-react';
import { supabase } from '@/lib/supabase/client';
import { useAuth } from '@/lib/auth/context';
import { StatCard } from '@/components/shared/stat-card';
import { ChartCard } from '@/components/shared/chart-card';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import type { Donation } from '@/types/database';
import { toast } from 'sonner';

export default function DonationsPage() {
  const { profile } = useAuth();
  const [donations, setDonations] = useState<Donation[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [newDonation, setNewDonation] = useState({ amount: '', purpose: 'Scholarship Fund' });

  const fetchDonations = useCallback(async () => {
    setLoading(true);
    const { data } = await supabase.from('donations').select('*, donor:profiles!donations_donor_id_fkey(full_name)').order('created_at', { ascending: false }).limit(50);
    setDonations((data ?? []) as Donation[]);
    setLoading(false);
  }, []);

  useEffect(() => { fetchDonations(); }, [fetchDonations]);

  const handleDonate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;
    const amount = Number(newDonation.amount);
    if (!amount || amount <= 0) { toast.error('Please enter a valid amount'); return; }
    const { error } = await supabase.from('donations').insert({
      donor_id: profile.id,
      amount,
      purpose: newDonation.purpose,
      status: 'COMPLETED',
    });
    if (error) { toast.error(error.message); } else {
      toast.success(`Thank you for your donation of $${amount}!`);
      setDialogOpen(false);
      setNewDonation({ amount: '', purpose: 'Scholarship Fund' });
      fetchDonations();
    }
  };

  const totalAmount = donations.reduce((sum, d) => sum + Number(d.amount), 0);
  const myDonations = donations.filter(d => d.donor_id === profile?.id);
  const myTotal = myDonations.reduce((sum, d) => sum + Number(d.amount), 0);

  const purposeData = donations.reduce((acc, d) => {
    const purpose = d.purpose ?? 'General';
    const existing = acc.find(a => a.name === purpose);
    if (existing) existing.value += Number(d.amount);
    else acc.push({ name: purpose, value: Number(d.amount) });
    return acc;
  }, [] as { name: string; value: number }[]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Donations</h1>
          <p className="text-slate-500 mt-1">Support your institution through contributions</p>
        </div>
        {profile && (profile.role === 'ALUMNI' || profile.role === 'EMPLOYER') && (
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild><Button className="gap-2"><Plus className="w-4 h-4" /> Make a Donation</Button></DialogTrigger>
            <DialogContent className="max-w-md">
              <DialogHeader><DialogTitle>Make a Donation</DialogTitle><DialogDescription>Thank you for your generosity</DialogDescription></DialogHeader>
              <form onSubmit={handleDonate} className="space-y-4">
                <div className="space-y-2"><Label htmlFor="amount">Amount (USD)</Label><Input id="amount" type="number" min="1" placeholder="100" value={newDonation.amount} onChange={(e) => setNewDonation({ ...newDonation, amount: e.target.value })} required /></div>
                <div className="space-y-2"><Label>Purpose</Label><Select value={newDonation.purpose} onValueChange={(v) => setNewDonation({ ...newDonation, purpose: v })}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="Scholarship Fund">Scholarship Fund</SelectItem><SelectItem value="Campus Development">Campus Development</SelectItem><SelectItem value="Research Grants">Research Grants</SelectItem><SelectItem value="Student Welfare">Student Welfare</SelectItem><SelectItem value="General">General</SelectItem></SelectContent></Select></div>
                <DialogFooter><Button type="submit" className="w-full gap-2"><Heart className="w-4 h-4" /> Donate</Button></DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard label="Total Donations" value={`$${totalAmount.toLocaleString()}`} icon={DollarSign} iconColor="bg-emerald-500/10 text-emerald-600" />
        <StatCard label="Total Contributors" value={new Set(donations.map(d => d.donor_id)).size} icon={HandCoins} iconColor="bg-sky-500/10 text-sky-600" />
        <StatCard label="Your Contributions" value={`$${myTotal.toLocaleString()}`} icon={TrendingUp} iconColor="bg-amber-500/10 text-amber-600" />
      </div>

      {purposeData.length > 0 && (
        <ChartCard title="Donations by Purpose" type="pie" data={purposeData} pieDataKey="value" pieNameKey="name" />
      )}

      <Card className="glass-card">
        <CardHeader><CardTitle className="text-base">Recent Donations</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          {loading ? (
            <div className="space-y-2">{Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-16 rounded-lg" />)}</div>
          ) : donations.length === 0 ? (
            <p className="text-sm text-slate-500 text-center py-8">No donations yet. Be the first to contribute!</p>
          ) : (
            donations.map((d) => (
              <div key={d.id} className="flex items-center gap-3 p-3 rounded-lg bg-slate-50 dark:bg-slate-800/50">
                <Avatar className="w-10 h-10"><AvatarFallback className="bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 text-xs">{d.donor?.full_name?.split(' ').map(n => n[0]).join('').slice(0, 2) ?? '?'}</AvatarFallback></Avatar>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{d.donor?.full_name ?? 'Anonymous'}</p>
                  <p className="text-xs text-slate-500">{d.purpose} • {new Date(d.created_at).toLocaleDateString()}</p>
                </div>
                <Badge variant="secondary" className="text-sm font-semibold">${Number(d.amount).toLocaleString()}</Badge>
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}
