'use client';

import { useEffect, useState, useCallback } from 'react';
import { FileBarChart, Activity } from 'lucide-react';
import { supabase } from '@/lib/supabase/client';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import type { AuditLog } from '@/types/database';

export default function AuditLogsPage() {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchLogs = useCallback(async () => {
    setLoading(true);
    const { data } = await supabase.from('audit_logs').select('*, actor:profiles!audit_logs_actor_id_fkey(full_name)').order('created_at', { ascending: false }).limit(100);
    setLogs((data ?? []) as AuditLog[]);
    setLoading(false);
  }, []);

  useEffect(() => { fetchLogs(); }, [fetchLogs]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Audit Logs</h1>
        <p className="text-slate-500 mt-1">System activity and change tracking</p>
      </div>

      {loading ? (
        <div className="space-y-2">{Array.from({ length: 8 }).map((_, i) => <Skeleton key={i} className="h-14 rounded-lg" />)}</div>
      ) : logs.length === 0 ? (
        <Card className="glass-card"><CardContent className="py-12 text-center text-slate-500">
          <Activity className="w-10 h-10 mx-auto mb-3 opacity-40" />
          No audit logs recorded yet
        </CardContent></Card>
      ) : (
        <div className="space-y-2">
          {logs.map((log) => (
            <Card key={log.id} className="glass-card">
              <CardContent className="p-3 flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-800 flex items-center justify-center shrink-0">
                  <FileBarChart className="w-4 h-4 text-slate-400" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-medium">{log.action}</p>
                    {log.entity_type && <Badge variant="outline" className="text-xs">{log.entity_type}</Badge>}
                  </div>
                  <p className="text-xs text-slate-500">
                    {log.actor?.full_name ?? 'System'} • {new Date(log.created_at).toLocaleString()}
                  </p>
                </div>
                {log.details && (
                  <code className="hidden sm:block text-xs text-slate-400 bg-slate-50 dark:bg-slate-800/50 px-2 py-1 rounded max-w-xs truncate">
                    {JSON.stringify(log.details).slice(0, 80)}
                  </code>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
