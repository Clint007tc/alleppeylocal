'use client';

import { useEffect, useState, useCallback } from 'react';

interface Session {
  id: string;
  name: string;
  slug: string;
  start_time: string;
  end_time: string;
  capacity: number;
  price: number;
  currency: string;
  active: boolean;
}

interface FieldEditorProps {
  label: string;
  value: string | number | boolean;
  type?: 'text' | 'number' | 'time' | 'toggle';
  onSave: (val: string | number | boolean) => Promise<void>;
}

function FieldEditor({ label, value, type = 'text', onSave }: FieldEditorProps) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(String(value));
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');

  const handleSave = async () => {
    setSaving(true);
    setMsg('');
    try {
      const parsed = type === 'number' ? Number(draft) : draft;
      await onSave(parsed);
      setMsg('Saved');
      setEditing(false);
    } catch (e: unknown) {
      setMsg(e instanceof Error ? e.message : 'Error saving');
    } finally {
      setSaving(false);
    }
  };

  if (type === 'toggle') {
    return (
      <div className="flex items-center justify-between py-3 border-b border-stone-800 last:border-0">
        <span className="text-stone-400 text-sm">{label}</span>
        <div className="flex items-center gap-3">
          {msg && <span className={`text-xs ${msg === 'Saved' ? 'text-emerald-400' : 'text-red-400'}`}>{msg}</span>}
          <button
            onClick={async () => {
              setSaving(true);
              setMsg('');
              try {
                await onSave(!value);
                setMsg('Saved');
              } catch (e: unknown) {
                setMsg(e instanceof Error ? e.message : 'Error');
              } finally {
                setSaving(false);
              }
            }}
            disabled={saving}
            className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${value ? 'bg-emerald-600' : 'bg-stone-700'} disabled:opacity-50`}
          >
            <span className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${value ? 'translate-x-4.5' : 'translate-x-0.5'}`} />
          </button>
          <span className={`text-xs ${value ? 'text-emerald-400' : 'text-stone-500'}`}>{value ? 'Active' : 'Inactive'}</span>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-between py-3 border-b border-stone-800 last:border-0">
      <span className="text-stone-400 text-sm">{label}</span>
      <div className="flex items-center gap-2">
        {msg && <span className={`text-xs ${msg === 'Saved' ? 'text-emerald-400' : 'text-red-400'}`}>{msg}</span>}
        {editing ? (
          <>
            <input
              type={type}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              className="bg-stone-800 border border-stone-600 rounded px-2 py-1 text-white text-sm w-28 focus:outline-none focus:border-amber-600"
              step={type === 'number' ? '0.01' : undefined}
            />
            <button onClick={handleSave} disabled={saving} className="text-xs bg-amber-700 hover:bg-amber-600 text-white px-2.5 py-1 rounded disabled:opacity-50">
              {saving ? '…' : 'Save'}
            </button>
            <button onClick={() => { setEditing(false); setDraft(String(value)); }} className="text-xs text-stone-500 hover:text-stone-300 px-1">
              Cancel
            </button>
          </>
        ) : (
          <>
            <span className="text-white text-sm font-medium">{String(value)}</span>
            <button onClick={() => { setEditing(true); setDraft(String(value)); setMsg(''); }} className="text-xs text-stone-500 hover:text-amber-400 px-1">
              Edit
            </button>
          </>
        )}
      </div>
    </div>
  );
}

function SessionPanel({ session, onRefresh }: { session: Session; onRefresh: () => void }) {
  const [error, setError] = useState('');

  const update = async (field: string, value: string | number | boolean) => {
    setError('');
    const body: Record<string, unknown> = { sessionId: session.id, field };

    if (field === 'capacity') {
      body.capacity = value;
    } else if (field === 'price') {
      body.price = value;
    } else if (field === 'active') {
      body.active = value;
    } else if (field === 'start_time') {
      body.startTime = value;
    } else if (field === 'end_time') {
      body.endTime = value;
    } else if (field === 'name') {
      body.name = value;
    } else if (field === 'currency') {
      body.currency = value;
    }

    const res = await fetch('/api/admin/sessions', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    const data = await res.json();
    if (!res.ok || data.error) {
      const msg = data.message || data.error || 'Update failed';
      setError(msg);
      throw new Error(msg);
    }
    onRefresh();
  };

  return (
    <div className="bg-stone-900 border border-stone-800 rounded-xl p-5">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-white font-semibold">{session.name}</h3>
        <span className={`text-xs px-2 py-0.5 rounded-full ${session.active ? 'bg-emerald-950 text-emerald-400' : 'bg-stone-800 text-stone-500'}`}>
          {session.active ? 'Active' : 'Inactive'}
        </span>
      </div>

      {error && (
        <div className="bg-red-950/50 border border-red-800 rounded px-3 py-2 text-red-400 text-xs mb-3">
          {error}
        </div>
      )}

      <div>
        <FieldEditor label="Name" value={session.name} onSave={(v) => update('name', v)} />
        <FieldEditor label="Active" value={session.active} type="toggle" onSave={(v) => update('active', v)} />
        <FieldEditor label="Start Time" value={session.start_time} type="time" onSave={(v) => update('start_time', v)} />
        <FieldEditor label="End Time" value={session.end_time} type="time" onSave={(v) => update('end_time', v)} />
        <FieldEditor label="Capacity" value={session.capacity} type="number" onSave={(v) => update('capacity', v)} />
        <FieldEditor label="Price" value={session.price} type="number" onSave={(v) => update('price', v)} />
        <FieldEditor label="Currency" value={session.currency} onSave={(v) => update('currency', v)} />
      </div>
    </div>
  );
}

export default function AdminSessionsPage() {
  const [sessions, setSessions] = useState<Session[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    try {
      const res = await fetch('/api/admin/sessions');
      if (!res.ok) throw new Error('Failed to load sessions');
      const data = await res.json();
      setSessions(data.sessions || []);
    } catch {
      setError('Unable to load session settings.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  return (
    <div className="max-w-3xl">
      <div className="mb-6">
        <h1 className="text-white text-xl font-semibold">Session Settings</h1>
        <p className="text-stone-500 text-sm mt-0.5">Changes apply immediately to the public website and booking engine.</p>
      </div>

      {loading && <div className="text-stone-500 text-sm">Loading…</div>}
      {error && (
        <div className="bg-red-950/50 border border-red-800 rounded-lg px-4 py-3 text-red-400 text-sm mb-4">{error}</div>
      )}

      <div className="space-y-4">
        {sessions.map((s) => (
          <SessionPanel key={s.id} session={s} onRefresh={load} />
        ))}
      </div>

      {!loading && sessions.length === 0 && !error && (
        <div className="text-stone-500 text-sm">No sessions found.</div>
      )}
    </div>
  );
}
