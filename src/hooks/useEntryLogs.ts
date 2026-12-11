import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { secureWrite } from '@/lib/secureWrite';

export interface EntryEditLog {
  id: string;
  entry_id: string | null;
  department_id: string | null;
  office_id: string | null;
  editor_code_id: string | null;
  editor_label: string | null;
  editor_code: string | null;
  action: 'create' | 'update' | 'delete';
  changes: Record<string, { from: any; to: any }> | null;
  entry_snapshot: any;
  is_read: boolean;
  created_at: string;
}

export function useEntryLogs(enabled: boolean = true) {
  const [logs, setLogs] = useState<EntryEditLog[]>([]);
  const [loading, setLoading] = useState(enabled);

  const fetchLogs = useCallback(async () => {
    const { data } = await supabase
      .from('entry_edit_logs')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(500);
    if (data) setLogs(data as any);
    setLoading(false);
  }, []);

  useEffect(() => {
    if (!enabled) return;
    fetchLogs();
    // Unique channel name per subscription: reusing an open channel name returns the
    // existing channel and adding postgres_changes callbacks to it after subscribe() throws.
    const channel = supabase
      .channel(`entry_edit_logs_${Math.random().toString(36).slice(2)}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'entry_edit_logs' }, (payload) => {
        // Apply the change locally for an instant unread-count update.
        setLogs((prev) => {
          if (payload.eventType === 'INSERT') {
            const row = payload.new as any;
            if (!row?.id || prev.some(l => l.id === row.id)) return prev;
            return [row, ...prev].slice(0, 500);
          }
          if (payload.eventType === 'UPDATE') {
            const row = payload.new as any;
            return prev.map(l => (l.id === row?.id ? { ...l, ...row } : l));
          }
          if (payload.eventType === 'DELETE') {
            const old = payload.old as any;
            return prev.filter(l => l.id !== old?.id);
          }
          return prev;
        });
      })
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, [enabled, fetchLogs]);

  const markAsRead = async (id: string) => {
    await secureWrite('entry_edit_logs', 'update', { is_read: true }, id);
    fetchLogs();
  };

  const markAllAsRead = async () => {
    // Bulk UPDATE through the Data API is blocked ("UPDATE requires a WHERE clause"),
    // so read-all goes through a security-definer function verified admin-side.
    const code = localStorage.getItem('phone_directory_access_code') || '';
    const { error } = await supabase.rpc('mark_entry_edit_logs_read' as any, { _code: code });
    if (!error) setLogs(prev => prev.map(l => ({ ...l, is_read: true })));
    else fetchLogs();
  };

  const remove = async (id: string) => {
    await secureWrite('entry_edit_logs', 'delete', null, id);
    fetchLogs();
  };

  const clearAll = async () => {
    const code = localStorage.getItem('phone_directory_access_code') || '';
    const { error } = await supabase.rpc('clear_entry_edit_logs' as any, { _code: code });
    if (!error) fetchLogs();
  };

  const unreadCount = logs.filter(l => !l.is_read).length;

  return { logs, loading, unreadCount, markAsRead, markAllAsRead, remove, clearAll, refetch: fetchLogs };
}

export async function logEntryEdit(params: {
  entry_id: string | null;
  department_id: string | null;
  office_id: string | null;
  editor_code_id: string | null;
  editor_label: string | null;
  editor_code: string | null;
  action: 'create' | 'update' | 'delete';
  changes?: Record<string, { from: any; to: any }> | null;
  entry_snapshot?: any;
}) {
  try {
    await secureWrite('entry_edit_logs', 'insert', {
      entry_id: params.entry_id,
      department_id: params.department_id,
      office_id: params.office_id,
      editor_code_id: params.editor_code_id,
      editor_label: params.editor_label,
      editor_code: params.editor_code,
      action: params.action,
      changes: params.changes ?? null,
      entry_snapshot: params.entry_snapshot ?? null,
    });
  } catch (err) {
    console.error('Failed to log entry edit:', err);
  }
}

export function diffEntries(before: any, after: any): Record<string, { from: any; to: any }> {
  const fields = ['extension', 'name', 'designation', 'phone', 'email', 'status'];
  const out: Record<string, { from: any; to: any }> = {};
  for (const f of fields) {
    const a = before?.[f] ?? null;
    const b = after?.[f] ?? null;
    if ((a || '') !== (b || '')) out[f] = { from: a, to: b };
  }
  return out;
}
