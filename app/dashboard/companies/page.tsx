'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Building2, MapPin, Globe, Briefcase } from 'lucide-react';
import { supabase } from '@/lib/supabase/client';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import type { Company, Job } from '@/types/database';

export default function CompaniesPage() {
  const [companies, setCompanies] = useState<(Company & { jobs?: Job[] })[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const { data } = await supabase.from('companies').select('*, jobs:jobs(*)').order('created_at', { ascending: false });
      setCompanies((data ?? []) as (Company & { jobs?: Job[] })[]);
      setLoading(false);
    })();
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Companies</h1>
        <p className="text-slate-500 mt-1">Browse companies hiring from your institution</p>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">{Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-48 rounded-xl" />)}</div>
      ) : companies.length === 0 ? (
        <Card className="glass-card"><CardContent className="py-12 text-center text-slate-500">No companies registered yet</CardContent></Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {companies.map((c) => (
            <Card key={c.id} className="glass-card hover:shadow-lg transition-all hover:-translate-y-1">
              <CardContent className="p-5">
                <div className="flex items-start gap-3">
                  <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-sky-500/10 to-blue-600/10 flex items-center justify-center shrink-0">
                    <Building2 className="w-7 h-7 text-sky-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold truncate">{c.name}</p>
                    {c.industry && <Badge variant="secondary" className="mt-1 text-xs">{c.industry}</Badge>}
                  </div>
                </div>
                {c.description && <p className="mt-3 text-sm text-slate-600 dark:text-slate-400 line-clamp-2">{c.description}</p>}
                <div className="mt-4 space-y-2 text-sm text-slate-600 dark:text-slate-400">
                  {c.location && <div className="flex items-center gap-2"><MapPin className="w-4 h-4 text-slate-400" /> {c.location}</div>}
                  {c.website && <div className="flex items-center gap-2"><Globe className="w-4 h-4 text-slate-400" /> <a href={c.website} target="_blank" rel="noopener noreferrer" className="hover:text-sky-600 truncate">{c.website}</a></div>}
                  <div className="flex items-center gap-2"><Briefcase className="w-4 h-4 text-slate-400" /> {c.jobs?.length ?? 0} active jobs</div>
                </div>
                <Link href="/dashboard/jobs"><Button variant="outline" size="sm" className="w-full mt-4">View Jobs</Button></Link>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
