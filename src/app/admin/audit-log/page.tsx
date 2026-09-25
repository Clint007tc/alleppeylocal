'use client';

import { useEffect, useState, useCallback } from 'react';

interface AuditLog {
  id: string;
  admin_user_id: string | null;
  action: string;
  entity_type: string;
  entity_id: string | null;
  old_value: Record<string, unknown> | null;
  new_value: Record<string, unknown> | null;
  created_at: string;
}

const ACTION_COLORS: Record<string, string> = {
  PRICE_CHANGED: 'bg-amber-950 text-amber-400',
  CAPACITY_CHANGED: 'bg-blue-950 text-blue-400',
  TIME_CHANGED: 'bg-purple-950 text-purple-400',
  SESSION_ENABLED: 'bg-emerald-950 text-emerald-400',
  SESSION_DISABLED: 'bg-red-950 text-red-400',
  DATE_OPENED: 'bg-emerald-950 text-emerald-400',
  DATE_CLOSED: 'bg-red-950 text-red-400',
  DATE_OVERRIDE_CREATED: 'bg-blue-950 text-blue-400',
  DATE_OVERRIDE_UPDATED: 'bg-amber-950 text-amber-400',
  BOOKING_CREATED: 'bg-emerald-950 text-emerald-400',
  BOOKING_CANCELLED: 'bg-red-950 text-red-400',
  BOOKING_STATUS_CHANGED: 'bg-stone-800 text-stone-400',
  SESSION_UPDATED: 'bg-stone-800 text-stone-400',
};

function formatTime(ts: string) {
  return new Date(ts).toLocaleString('en-IN', {
    day: 'numeric', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
    timeZone: 'Asia/Kolkata',
  });
}

function DiffView({ old_value, new_value }: { old_value: Record<string, unknown> | null; new_value: Record<string, unknown> | null }) {
  if (!old_value && !new_value) return null;
  const keys = Array.from(new Set([
    ...Object.keys(old_value || {}),
    ...Object.keys(new_value || {}),
  ]));

  return (
    <div className="mt-1.5 space-y-0.5">
      {keys.map((k) => {
        const oldVal = old_value?.[k];
        const newVal = new_value?.[k];
        const changed = JSON.stringify(oldVal) !== JSON.stringify(newVal);
        return (
          <div key={k} className="flex items-center gap-2 text-xs">
            <span className="text-stone-600 w-24 truncate">{k}</span>
            {oldVal !== undefined && (
              <span className={`${changed ? 'text-red-400 line-through' : 'text-stone-500'}`}>
                {String(oldVal)}
              </span>
            )}
            {changed && newVal !== undefined && (
              <>
                <span className="text-stone-600">→</span>
                <span className="text-emerald-400">{String(newVal)}</span>
              </>
            )}
          </div>
        );
      })}
    </div>
  );
}

const ALL_ACTIONS = [
  'PRICE_CHANGED', 'CAPACITY_CHANGED', 'TIME_CHANGED',
  'SESSION_ENABLED', 'SESSION_DISABLED', 'SESSION_UPDATED',
  'DATE_OPENED', 'DATE_CLOSED', 'DATE_OVERRIDE_CREATED', 'DATE_OVERRIDE_UPDATED',
  'BOOKING_CREATED', 'BOOKING_CANCELLED', 'BOOKING_STATUS_CHANGED',
];

export default function AdminAuditLogPage() {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [actionFilter, setActionFilter] = useState('');
  const [expanded, setExpanded] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const p = new URLSearchParams({ page: String(page) });
      if (actionFilter) p.set('action', actionFilter);
      const res = await fetch(`/api/admin/audit-log?${p}`);
      const data = await res.json();
      setLogs(data.logs || []);
      setTotal(data.total || 0);
    } catch {
      // silent
    } finally {
      setLoading(false);
    }
  }, [page, actionFilter]);

  useEffect(() => { load(); }, [load]);

  return (
    <div className="max-w-4xl">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-white text-xl font-semibold">Audit Log</h1>
          <p className="text-stone-500 text-sm mt-0.5">{total} entries — read-only</p>
        </div>
        <select
          value={actionFilter}
          onChange={(e) => { setActionFilter(e.target.value); setPage(1); }}
          className="bg-stone-900 border border-stone-700 rounded px-3 py-1.5 text-stone-300 text-xs focus:outline-none"
        >
          <option value="">All actions</option>
          {ALL_ACTIONS.map((a) => <option key={a} value={a}>{a}</option>)}
        </select>
      </div>

      {loading ? (
        <div className="text-stone-500 text-sm">Loading…</div>
      ) : logs.length === 0 ? (
        <div className="text-stone-500 text-sm">No audit log entries found.</div>
      ) : (
        <div className="space-y-2">
          {logs.map((log) => (
            <div
              key={log.id}
              className="bg-stone-900 border border-stone-800 rounded-xl px-4 py-3 cursor-pointer hover:border-stone-700 transition-colors"
              onClick={() => setExpanded(expanded === log.id ? null : log.id)}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${ACTION_COLORS[log.action] || 'bg-stone-800 text-stone-400'}`}>
                    {log.action}
                  </span>
                  <span className="text-stone-500 text-xs">{log.entity_type}</span>
                </div>
                <span className="text-stone-600 text-xs">{formatTime(log.created_at)}</span>
              </div>

              {expanded === log.id && (
                <div className="mt-3 pt-3 border-t border-stone-800">
                  <div className="text-stone-600 text-xs mb-1.5">
                    Admin: {log.admin_user_id ? log.admin_user_id.slice(0, 8) + '…' : 'system'}
                    {log.entity_id && <span className="ml-3">Entity: {log.entity_id.slice(0, 8)}…</span>}
                  </div>
                  <DiffView old_value={log.old_value} new_value={log.new_value} />
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {total > 50 && (
        <div className="flex items-center justify-between mt-4">
          <span className="text-stone-500 text-xs">Page {page}</span>
          <div className="flex gap-2">
            <button disabled={page === 1} onClick={() => setPage((p) => p - 1)}
              className="text-xs text-stone-400 hover:text-white disabled:opacity-30 px-3 py-1 border border-stone-700 rounded">
              Prev
            </button>
            <button disabled={page * 50 >= total} onClick={() => setPage((p) => p + 1)}
              className="text-xs text-stone-400 hover:text-white disabled:opacity-30 px-3 py-1 border border-stone-700 rounded">
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
