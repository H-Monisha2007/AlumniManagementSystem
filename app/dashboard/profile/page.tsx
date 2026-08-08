'use client';

import { useEffect, useState, useCallback } from 'react';
import { User, Plus, Trash2, GraduationCap, Briefcase, Award, FolderGit2, Star, Save } from 'lucide-react';
import { supabase } from '@/lib/supabase/client';
import { useAuth } from '@/lib/auth/context';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import type { Education, Experience, Skill, Project, Certificate } from '@/types/database';
import { toast } from 'sonner';

export default function ProfilePage() {
  const { profile, refreshProfile } = useAuth();
  const [education, setEducation] = useState<Education[]>([]);
  const [experience, setExperience] = useState<Experience[]>([]);
  const [skills, setSkills] = useState<Skill[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [certificates, setCertificates] = useState<Certificate[]>([]);
  const [profileForm, setProfileForm] = useState({
    full_name: '', phone: '', bio: '', location: '', batch_year: '', department: '', degree: '',
    current_company: '', current_designation: '', linkedin_url: '', github_url: '', portfolio_url: '',
  });
  const [newSkill, setNewSkill] = useState('');
  const [saving, setSaving] = useState(false);

  const fetchAll = useCallback(async () => {
    if (!profile) return;
    setProfileForm({
      full_name: profile.full_name ?? '',
      phone: profile.phone ?? '',
      bio: profile.bio ?? '',
      location: profile.location ?? '',
      batch_year: profile.batch_year?.toString() ?? '',
      department: profile.department ?? '',
      degree: profile.degree ?? '',
      current_company: profile.current_company ?? '',
      current_designation: profile.current_designation ?? '',
      linkedin_url: profile.linkedin_url ?? '',
      github_url: profile.github_url ?? '',
      portfolio_url: profile.portfolio_url ?? '',
    });
    const [eduRes, expRes, skillRes, projRes, certRes] = await Promise.all([
      supabase.from('education').select('*').eq('user_id', profile.id).order('created_at', { ascending: false }),
      supabase.from('experience').select('*').eq('user_id', profile.id).order('created_at', { ascending: false }),
      supabase.from('skills').select('*').eq('user_id', profile.id).order('created_at', { ascending: false }),
      supabase.from('projects').select('*').eq('user_id', profile.id).order('created_at', { ascending: false }),
      supabase.from('certificates').select('*').eq('user_id', profile.id).order('created_at', { ascending: false }),
    ]);
    setEducation((eduRes.data ?? []) as Education[]);
    setExperience((expRes.data ?? []) as Experience[]);
    setSkills((skillRes.data ?? []) as Skill[]);
    setProjects((projRes.data ?? []) as Project[]);
    setCertificates((certRes.data ?? []) as Certificate[]);
  }, [profile]);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  const saveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;
    setSaving(true);
    const { error } = await supabase.from('profiles').update({
      full_name: profileForm.full_name.trim() || profile.full_name,
      phone: profileForm.phone?.trim() || null,
      bio: profileForm.bio?.trim() || null,
      location: profileForm.location?.trim() || null,
      batch_year: profileForm.batch_year ? Number(profileForm.batch_year) : null,
      department: profileForm.department?.trim() || null,
      degree: profileForm.degree?.trim() || null,
      current_company: profileForm.current_company?.trim() || null,
      current_designation: profileForm.current_designation?.trim() || null,
      linkedin_url: profileForm.linkedin_url?.trim() || null,
      github_url: profileForm.github_url?.trim() || null,
      portfolio_url: profileForm.portfolio_url?.trim() || null,
    }).eq('id', profile.id);
    if (error) {
      toast.error(error.message);
    } else {
      toast.success('Profile updated!');
      await refreshProfile();
    }
    setSaving(false);
  };

  const addSkill = async () => {
    if (!profile || !newSkill.trim()) return;
    const { data, error } = await supabase.from('skills').insert({ user_id: profile.id, name: newSkill.trim() }).select('*').single();
    if (error) { toast.error(error.message); } else { setSkills(prev => [data as Skill, ...prev]); setNewSkill(''); }
  };

  const removeSkill = async (id: string) => {
    await supabase.from('skills').delete().eq('id', id);
    setSkills(prev => prev.filter(s => s.id !== id));
  };

  const addEducation = async () => {
    if (!profile) return;
    const { data, error } = await supabase.from('education').insert({ user_id: profile.id, institution: 'New Institution', degree: 'Degree' }).select('*').single();
    if (!error && data) setEducation(prev => [data as Education, ...prev]);
  };

  const updateEducation = async (id: string, field: string, value: string) => {
    const update: Record<string, unknown> = { [field]: field.includes('year') ? (value ? Number(value) : null) : value || null };
    await supabase.from('education').update(update).eq('id', id);
  };

  const removeEducation = async (id: string) => {
    await supabase.from('education').delete().eq('id', id);
    setEducation(prev => prev.filter(e => e.id !== id));
  };

  const addExperience = async () => {
    if (!profile) return;
    const { data, error } = await supabase.from('experience').insert({ user_id: profile.id, company: 'New Company', designation: 'Position' }).select('*').single();
    if (!error && data) setExperience(prev => [data as Experience, ...prev]);
  };

  const updateExperience = async (id: string, field: string, value: string) => {
    const update: Record<string, unknown> = { [field]: value || null };
    await supabase.from('experience').update(update).eq('id', id);
  };

  const removeExperience = async (id: string) => {
    await supabase.from('experience').delete().eq('id', id);
    setExperience(prev => prev.filter(e => e.id !== id));
  };

  const addProject = async () => {
    if (!profile) return;
    const { data, error } = await supabase.from('projects').insert({ user_id: profile.id, title: 'New Project' }).select('*').single();
    if (!error && data) setProjects(prev => [data as Project, ...prev]);
  };

  const updateProject = async (id: string, field: string, value: string) => {
    await supabase.from('projects').update({ [field]: value || null }).eq('id', id);
  };

  const removeProject = async (id: string) => {
    await supabase.from('projects').delete().eq('id', id);
    setProjects(prev => prev.filter(p => p.id !== id));
  };

  const addCertificate = async () => {
    if (!profile) return;
    const { data, error } = await supabase.from('certificates').insert({ user_id: profile.id, title: 'New Certificate' }).select('*').single();
    if (!error && data) setCertificates(prev => [data as Certificate, ...prev]);
  };

  const updateCertificate = async (id: string, field: string, value: string) => {
    await supabase.from('certificates').update({ [field]: value || null }).eq('id', id);
  };

  const removeCertificate = async (id: string) => {
    await supabase.from('certificates').delete().eq('id', id);
    setCertificates(prev => prev.filter(c => c.id !== id));
  };

  if (!profile) return null;
  const initials = profile.full_name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">My Profile</h1>
        <p className="text-slate-500 mt-1">Manage your professional profile and portfolio</p>
      </div>

      <Tabs defaultValue="overview" className="w-full">
        <TabsList className="grid w-full grid-cols-2 sm:grid-cols-6 mb-4">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="education">Education</TabsTrigger>
          <TabsTrigger value="experience">Experience</TabsTrigger>
          <TabsTrigger value="skills">Skills</TabsTrigger>
          <TabsTrigger value="projects">Projects</TabsTrigger>
          <TabsTrigger value="certificates">Certificates</TabsTrigger>
        </TabsList>

        {/* Overview */}
        <TabsContent value="overview">
          <Card className="glass-card">
            <CardHeader><CardTitle className="text-base flex items-center gap-2"><User className="w-5 h-5" /> Basic Information</CardTitle></CardHeader>
            <CardContent>
              <form onSubmit={saveProfile} className="space-y-4">
                <div className="flex items-center gap-4 mb-4">
                  <Avatar className="w-20 h-20 border-4 border-sky-500/20"><AvatarFallback className="bg-sky-500/10 text-sky-700 dark:text-sky-300 text-2xl font-bold">{initials}</AvatarFallback></Avatar>
                  <div><p className="font-semibold text-lg">{profile.full_name}</p><p className="text-sm text-slate-500">{profile.email}</p></div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2"><Label htmlFor="full_name">Full Name</Label><Input id="full_name" value={profileForm.full_name} onChange={(e) => setProfileForm({ ...profileForm, full_name: e.target.value })} /></div>
                  <div className="space-y-2"><Label htmlFor="phone">Phone</Label><Input id="phone" value={profileForm.phone} onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })} /></div>
                  <div className="space-y-2"><Label htmlFor="location">Location</Label><Input id="location" value={profileForm.location} onChange={(e) => setProfileForm({ ...profileForm, location: e.target.value })} /></div>
                  <div className="space-y-2"><Label htmlFor="batch_year">Batch Year</Label><Input id="batch_year" type="number" value={profileForm.batch_year} onChange={(e) => setProfileForm({ ...profileForm, batch_year: e.target.value })} /></div>
                  <div className="space-y-2"><Label htmlFor="department">Department</Label><Input id="department" value={profileForm.department} onChange={(e) => setProfileForm({ ...profileForm, department: e.target.value })} /></div>
                  <div className="space-y-2"><Label htmlFor="degree">Degree</Label><Input id="degree" value={profileForm.degree} onChange={(e) => setProfileForm({ ...profileForm, degree: e.target.value })} /></div>
                  <div className="space-y-2"><Label htmlFor="current_company">Current Company</Label><Input id="current_company" value={profileForm.current_company} onChange={(e) => setProfileForm({ ...profileForm, current_company: e.target.value })} /></div>
                  <div className="space-y-2"><Label htmlFor="current_designation">Current Designation</Label><Input id="current_designation" value={profileForm.current_designation} onChange={(e) => setProfileForm({ ...profileForm, current_designation: e.target.value })} /></div>
                  <div className="space-y-2"><Label htmlFor="linkedin_url">LinkedIn URL</Label><Input id="linkedin_url" value={profileForm.linkedin_url} onChange={(e) => setProfileForm({ ...profileForm, linkedin_url: e.target.value })} /></div>
                  <div className="space-y-2"><Label htmlFor="github_url">GitHub URL</Label><Input id="github_url" value={profileForm.github_url} onChange={(e) => setProfileForm({ ...profileForm, github_url: e.target.value })} /></div>
                  <div className="space-y-2"><Label htmlFor="portfolio_url">Portfolio URL</Label><Input id="portfolio_url" value={profileForm.portfolio_url} onChange={(e) => setProfileForm({ ...profileForm, portfolio_url: e.target.value })} /></div>
                </div>
                <div className="space-y-2"><Label htmlFor="bio">Bio</Label><Textarea id="bio" value={profileForm.bio} onChange={(e) => setProfileForm({ ...profileForm, bio: e.target.value })} rows={3} /></div>
                <Button type="submit" disabled={saving} className="gap-2"><Save className="w-4 h-4" /> {saving ? 'Saving...' : 'Save Changes'}</Button>
              </form>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Education */}
        <TabsContent value="education">
          <Card className="glass-card">
            <CardHeader><CardTitle className="text-base flex items-center justify-between"><span className="flex items-center gap-2"><GraduationCap className="w-5 h-5" /> Education</span><Button size="sm" variant="outline" onClick={addEducation} className="gap-1.5"><Plus className="w-3.5 h-3.5" /> Add</Button></CardTitle></CardHeader>
            <CardContent className="space-y-4">
              {education.length === 0 && <p className="text-sm text-slate-500 text-center py-4">No education records</p>}
              {education.map((edu) => (
                <div key={edu.id} className="p-4 rounded-lg bg-slate-50 dark:bg-slate-800/50 space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <Input placeholder="Institution" defaultValue={edu.institution} onChange={(e) => updateEducation(edu.id, 'institution', e.target.value)} />
                    <Input placeholder="Degree" defaultValue={edu.degree} onChange={(e) => updateEducation(edu.id, 'degree', e.target.value)} />
                    <Input placeholder="Field" defaultValue={edu.field ?? ''} onChange={(e) => updateEducation(edu.id, 'field', e.target.value)} />
                    <Input placeholder="Grade" defaultValue={edu.grade ?? ''} onChange={(e) => updateEducation(edu.id, 'grade', e.target.value)} />
                    <Input placeholder="Start Year" type="number" defaultValue={edu.start_year ?? ''} onChange={(e) => updateEducation(edu.id, 'start_year', e.target.value)} />
                    <Input placeholder="End Year" type="number" defaultValue={edu.end_year ?? ''} onChange={(e) => updateEducation(edu.id, 'end_year', e.target.value)} />
                  </div>
                  <Button size="sm" variant="ghost" className="text-red-500" onClick={() => removeEducation(edu.id)}><Trash2 className="w-3.5 h-3.5 mr-1" /> Remove</Button>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Experience */}
        <TabsContent value="experience">
          <Card className="glass-card">
            <CardHeader><CardTitle className="text-base flex items-center justify-between"><span className="flex items-center gap-2"><Briefcase className="w-5 h-5" /> Experience</span><Button size="sm" variant="outline" onClick={addExperience} className="gap-1.5"><Plus className="w-3.5 h-3.5" /> Add</Button></CardTitle></CardHeader>
            <CardContent className="space-y-4">
              {experience.length === 0 && <p className="text-sm text-slate-500 text-center py-4">No experience records</p>}
              {experience.map((exp) => (
                <div key={exp.id} className="p-4 rounded-lg bg-slate-50 dark:bg-slate-800/50 space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <Input placeholder="Company" defaultValue={exp.company} onChange={(e) => updateExperience(exp.id, 'company', e.target.value)} />
                    <Input placeholder="Designation" defaultValue={exp.designation} onChange={(e) => updateExperience(exp.id, 'designation', e.target.value)} />
                    <Input placeholder="Start Date" type="date" defaultValue={exp.start_date ?? ''} onChange={(e) => updateExperience(exp.id, 'start_date', e.target.value)} />
                    <Input placeholder="End Date" type="date" defaultValue={exp.end_date ?? ''} onChange={(e) => updateExperience(exp.id, 'end_date', e.target.value)} />
                  </div>
                  <Textarea placeholder="Description" defaultValue={exp.description ?? ''} onChange={(e) => updateExperience(exp.id, 'description', e.target.value)} rows={2} />
                  <Button size="sm" variant="ghost" className="text-red-500" onClick={() => removeExperience(exp.id)}><Trash2 className="w-3.5 h-3.5 mr-1" /> Remove</Button>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Skills */}
        <TabsContent value="skills">
          <Card className="glass-card">
            <CardHeader><CardTitle className="text-base flex items-center gap-2"><Star className="w-5 h-5" /> Skills</CardTitle></CardHeader>
            <CardContent>
              <div className="flex gap-2 mb-4">
                <Input placeholder="Add a skill..." value={newSkill} onChange={(e) => setNewSkill(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addSkill())} />
                <Button onClick={addSkill}><Plus className="w-4 h-4" /></Button>
              </div>
              <div className="flex flex-wrap gap-2">
                {skills.length === 0 && <p className="text-sm text-slate-500">No skills added yet</p>}
                {skills.map((s) => (
                  <Badge key={s.id} variant="secondary" className="px-3 py-1.5 gap-1.5">
                    {s.name}
                    <button onClick={() => removeSkill(s.id)} className="ml-1 hover:text-red-500"><Trash2 className="w-3 h-3" /></button>
                  </Badge>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Projects */}
        <TabsContent value="projects">
          <Card className="glass-card">
            <CardHeader><CardTitle className="text-base flex items-center justify-between"><span className="flex items-center gap-2"><FolderGit2 className="w-5 h-5" /> Projects</span><Button size="sm" variant="outline" onClick={addProject} className="gap-1.5"><Plus className="w-3.5 h-3.5" /> Add</Button></CardTitle></CardHeader>
            <CardContent className="space-y-4">
              {projects.length === 0 && <p className="text-sm text-slate-500 text-center py-4">No projects added</p>}
              {projects.map((p) => (
                <div key={p.id} className="p-4 rounded-lg bg-slate-50 dark:bg-slate-800/50 space-y-3">
                  <Input placeholder="Project Title" defaultValue={p.title} onChange={(e) => updateProject(p.id, 'title', e.target.value)} />
                  <Textarea placeholder="Description" defaultValue={p.description ?? ''} onChange={(e) => updateProject(p.id, 'description', e.target.value)} rows={2} />
                  <Input placeholder="Project Link" defaultValue={p.link ?? ''} onChange={(e) => updateProject(p.id, 'link', e.target.value)} />
                  <Button size="sm" variant="ghost" className="text-red-500" onClick={() => removeProject(p.id)}><Trash2 className="w-3.5 h-3.5 mr-1" /> Remove</Button>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Certificates */}
        <TabsContent value="certificates">
          <Card className="glass-card">
            <CardHeader><CardTitle className="text-base flex items-center justify-between"><span className="flex items-center gap-2"><Award className="w-5 h-5" /> Certificates</span><Button size="sm" variant="outline" onClick={addCertificate} className="gap-1.5"><Plus className="w-3.5 h-3.5" /> Add</Button></CardTitle></CardHeader>
            <CardContent className="space-y-4">
              {certificates.length === 0 && <p className="text-sm text-slate-500 text-center py-4">No certificates added</p>}
              {certificates.map((c) => (
                <div key={c.id} className="p-4 rounded-lg bg-slate-50 dark:bg-slate-800/50 space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <Input placeholder="Certificate Title" defaultValue={c.title} onChange={(e) => updateCertificate(c.id, 'title', e.target.value)} />
                    <Input placeholder="Issuer" defaultValue={c.issuer ?? ''} onChange={(e) => updateCertificate(c.id, 'issuer', e.target.value)} />
                    <Input placeholder="Issue Date" type="date" defaultValue={c.issue_date ?? ''} onChange={(e) => updateCertificate(c.id, 'issue_date', e.target.value)} />
                    <Input placeholder="Credential URL" defaultValue={c.credential_url ?? ''} onChange={(e) => updateCertificate(c.id, 'credential_url', e.target.value)} />
                  </div>
                  <Button size="sm" variant="ghost" className="text-red-500" onClick={() => removeCertificate(c.id)}><Trash2 className="w-3.5 h-3.5 mr-1" /> Remove</Button>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
