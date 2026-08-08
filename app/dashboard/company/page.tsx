'use client';

import { useEffect, useState, useCallback } from 'react';
import { Building2, Save, Plus, Globe, MapPin } from 'lucide-react';
import { supabase } from '@/lib/supabase/client';
import { useAuth } from '@/lib/auth/context';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import type { Company } from '@/types/database';
import { toast } from 'sonner';

export default function CompanyProfilePage() {
  const { profile } = useAuth();
  const [company, setCompany] = useState<Company | null>(null);
  const [form, setForm] = useState({ name: '', description: '', industry: '', website: '', location: '' });
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);

  const fetchCompany = useCallback(async () => {
    if (!profile) return;
    setLoading(true);
    const { data } = await supabase.from('companies').select('*').eq('owner_id', profile.id).maybeSingle();
    if (data) {
      setCompany(data as Company);
      setForm({ name: data.name ?? '', description: data.description ?? '', industry: data.industry ?? '', website: data.website ?? '', location: data.location ?? '' });
    }
    setLoading(false);
  }, [profile]);

  useEffect(() => { fetchCompany(); }, [fetchCompany]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;
    setSaving(true);
    if (company) {
      const { error } = await supabase.from('companies').update({
        name: form.name, description: form.description || null, industry: form.industry || null,
        website: form.website || null, location: form.location || null,
      }).eq('id', company.id);
      if (error) { toast.error(error.message); } else { toast.success('Company profile updated!'); fetchCompany(); }
    } else {
      const { error } = await supabase.from('companies').insert({
        owner_id: profile.id, name: form.name, description: form.description || null,
        industry: form.industry || null, website: form.website || null, location: form.location || null,
      });
      if (error) { toast.error(error.message); } else { toast.success('Company profile created!'); fetchCompany(); }
    }
    setSaving(false);
  };

  if (loading) return <div className="h-64 rounded-xl bg-slate-200/50 animate-pulse" />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Company Profile</h1>
        <p className="text-slate-500 mt-1">Manage your company information visible to candidates</p>
      </div>

      <Card className="glass-card">
        <CardHeader><CardTitle className="text-base flex items-center gap-2"><Building2 className="w-5 h-5" /> Company Details</CardTitle></CardHeader>
        <CardContent>
          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2"><Label htmlFor="name">Company Name</Label><Input id="name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required /></div>
              <div className="space-y-2"><Label htmlFor="industry">Industry</Label><Input id="industry" value={form.industry} onChange={(e) => setForm({ ...form, industry: e.target.value })} /></div>
              <div className="space-y-2"><Label htmlFor="website">Website</Label><Input id="website" value={form.website} onChange={(e) => setForm({ ...form, website: e.target.value })} /></div>
              <div className="space-y-2"><Label htmlFor="location">Location</Label><Input id="location" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} /></div>
            </div>
            <div className="space-y-2"><Label htmlFor="description">Description</Label><Textarea id="description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={4} /></div>
            <Button type="submit" disabled={saving} className="gap-2"><Save className="w-4 h-4" /> {saving ? 'Saving...' : company ? 'Save Changes' : 'Create Company Profile'}</Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
