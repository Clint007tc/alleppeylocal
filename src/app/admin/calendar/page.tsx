'use client';

import { useEffect, useState, useCallback } from 'react';

// Canonical session availability shape (matches get_availability() return value)
interface SessionAvail {
  session_slug: string;
  session_name: string;
  effective_capacity: number;
  confirmed_guests: number;
  active_hold_guests: number;
  remaining_guests: number;
  availability_status: string;
  bookable: boolean;
  error?: string;
}

// Canonical day entry shape from get_availability_range()
interface DayEntry {
  date: string;
  sessions: SessionAvail[];
}

interface OperatingDate {
  id: string;
  operating_date: string;
  status: string;
  notes?: string;
}

interface Session {
  id: string;
  name: string;
  slug: string;
  start_time: string;
  end_time: string;
  price: number;
  capacity: number;
  currency: string;
}

function getWeekDates(offset: number): { start: string; end: string } {
  const now = new Date();
  now.setDate(now.getDate() + offset * 7);
  const start = new Date(now);
  start.setDate(start.getDate() - start.getDay());
  const end = new Date(start);
  end.setDate(end.getDate() + 27); // 4 weeks
  return {
    start: start.toISOString().split('T')[0],
    end: end.toISOString().split('T')[0],
  };
}

function SessionAvailBadge({ avail }: { avail: SessionAvail | undefined }) {
  if (!avail || avail.error) return <span className="text-stone-600 text-xs">—</span>;
  const confirmed = avail.confirmed_guests ?? 0;
  const held = avail.active_hold_guests ?? 0;
  const remaining = avail.remaining_guests;
  const isSoldOut = avail.availability_status === 'sold_out';
  return (
    <div className="text-xs space-y-0.5">
      <div className="flex items-center gap-2">
        <span className={isSoldOut ? 'text-red-400 font-semibold' : 'text-emerald-400 font-semibold'}>
          {remaining} avail
        </span>
        {held > 0 && (
          <span className="text-amber-400">{held} held</span>
        )}
        {confirmed > 0 && (
          <span className="text-sky-400">{confirmed} conf</span>
        )}
      </div>
    </div>
  );
}

export default function AdminCalendarPage() {
  const [weekOffset, setWeekOffset] = useState(0);
  const [calendar, setCalendar] = useState<DayEntry[]>([]);
  const [opDates, setOpDates] = useState<OperatingDate[]>([]);
  const [sessions, setSessions] = useState<Session[]>([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState('');

  // Override modal state
  const [overrideModal, setOverrideModal] = useState<{ date: string; session: Session | null } | null>(null);
  const [overrideForm, setOverrideForm] = useState({
    priceOverride: '', capacityOverride: '', startTime: '', endTime: '', status: '', notes: '',
  });
  const [overrideSaving, setOverrideSaving] = useState(false);
  const [overrideMsg, setOverrideMsg] = useState('');

  const { start, end } = getWeekDates(weekOffset);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [calRes, datesRes, sessRes] = await Promise.all([
        fetch(`/api/admin/calendar?start=${start}&end=${end}`),
        fetch(`/api/admin/operating-dates?start=${start}&end=${end}`),
        fetch('/api/admin/sessions'),
      ]);
      const [calData, datesData, sessData] = await Promise.all([
        calRes.json(), datesRes.json(), sessRes.json(),
      ]);
      // calData.calendar is now always DayEntry[] with sessions[] array (canonical shape)
      setCalendar(calData.calendar || []);
      setOpDates(datesData.dates || []);
      setSessions(sessData.sessions || []);
    } catch {
      setMsg('Failed to load calendar data.');
    } finally {
      setLoading(false);
    }
  }, [start, end]);

  useEffect(() => { load(); }, [load]);

  const toggleDate = async (date: string, currentStatus: string | undefined) => {
    setMsg('');
    const newStatus = currentStatus === 'open' ? 'closed' : 'open';
    const res = await fetch('/api/admin/operating-dates', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ date, status: newStatus }),
    });
    const data = await res.json();
    if (!res.ok || data.error) {
      setMsg(data.message || 'Failed to update date');
      return;
    }
    setMsg(`${date} marked as ${newStatus}`);
    load();
  };

  const openOverrideModal = (date: string, session: Session) => {
    setOverrideModal({ date, session });
    setOverrideForm({ priceOverride: '', capacityOverride: '', startTime: '', endTime: '', status: '', notes: '' });
    setOverrideMsg('');
  };

  const saveOverride = async () => {
    if (!overrideModal?.session) return;
    setOverrideSaving(true);
    setOverrideMsg('');
    const res = await fetch('/api/admin/overrides', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        date: overrideModal.date,
        sessionId: overrideModal.session.id,
        priceOverride: overrideForm.priceOverride ? Number(overrideForm.priceOverride) : null,
        capacityOverride: overrideForm.capacityOverride ? Number(overrideForm.capacityOverride) : null,
        startTime: overrideForm.startTime || null,
        endTime: overrideForm.endTime || null,
        status: overrideForm.status || null,
        notes: overrideForm.notes || null,
      }),
    });
    const data = await res.json();
    setOverrideSaving(false);
    if (!res.ok || data.error) {
      setOverrideMsg(data.message || 'Failed to save override');
      return;
    }
    setOverrideMsg('Override saved');
    setTimeout(() => { setOverrideModal(null); load(); }, 800);
  };

  const getDateStatus = (date: string) => opDates.find((d) => d.operating_date === date);
  const getDayEntry = (date: string) => calendar.find((d) => d.date === date);

  // Helper: get a specific session's availability from the canonical sessions[] array
  const getSessionAvail = (dayEntry: DayEntry | undefined, slug: string): SessionAvail | undefined => {
    if (!dayEntry) return undefined;
    return dayEntry.sessions.find((s) => s.session_slug === slug);
  };

  // Generate date range for display
  const displayDates: string[] = [];
  const cur = new Date(start + 'T00:00:00');
  const endDate = new Date(end + 'T00:00:00');
  while (cur <= endDate) {
    displayDates.push(cur.toISOString().split('T')[0]);
    cur.setDate(cur.getDate() + 1);
  }

  return (
    <div className="max-w-5xl">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-white text-xl font-semibold">Operating Calendar</h1>
          <p className="text-stone-500 text-sm mt-0.5">Open/close dates and set date-specific overrides.</p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => setWeekOffset((w) => w - 1)} className="text-stone-400 hover:text-white px-2 py-1 text-sm">← Prev</button>
          <button onClick={() => setWeekOffset(0)} className="text-stone-500 hover:text-stone-300 text-xs px-2">Today</button>
          <button onClick={() => setWeekOffset((w) => w + 1)} className="text-stone-400 hover:text-white px-2 py-1 text-sm">Next →</button>
        </div>
      </div>

      {msg && (
        <div className="bg-stone-800 border border-stone-700 rounded px-3 py-2 text-stone-300 text-xs mb-4">{msg}</div>
      )}

      {loading ? (
        <div className="text-stone-500 text-sm">Loading…</div>
      ) : (
        <div className="space-y-2">
          {displayDates.map((date) => {
            const opDate = getDateStatus(date);
            const dayEntry = getDayEntry(date);
            const isOpen = opDate?.status === 'open';
            const isClosed = opDate?.status === 'closed';
            const isPast = date < new Date().toISOString().split('T')[0];

            const label = new Date(date + 'T00:00:00').toLocaleDateString('en-IN', {
              weekday: 'short', day: 'numeric', month: 'short',
            });

            // Use canonical sessions[] array to get morning/evening availability
            const morningAvail = getSessionAvail(dayEntry, 'morning');
            const eveningAvail = getSessionAvail(dayEntry, 'evening');

            return (
              <div key={date} className={`bg-stone-900 border rounded-xl px-4 py-3 ${isClosed ? 'border-red-900/50 opacity-70' : isOpen ? 'border-stone-800' : 'border-stone-800/50'}`}>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="text-stone-300 text-sm font-medium w-28">{label}</span>
                    <span className={`text-xs px-2 py-0.5 rounded-full ${isOpen ? 'bg-emerald-950 text-emerald-400' : isClosed ? 'bg-red-950 text-red-400' : 'bg-stone-800 text-stone-500'}`}>
                      {isOpen ? 'Open' : isClosed ? 'Closed' : 'Not set'}
                    </span>
                    {dayEntry && (
                      <div className="hidden sm:flex items-center gap-4 ml-2">
                        <div>
                          <span className="text-stone-600 text-xs mr-1">AM</span>
                          <SessionAvailBadge avail={morningAvail} />
                        </div>
                        <div>
                          <span className="text-stone-600 text-xs mr-1">PM</span>
                          <SessionAvailBadge avail={eveningAvail} />
                        </div>
                      </div>
                    )}
                  </div>
                  {!isPast && (
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => toggleDate(date, opDate?.status)}
                        className="text-xs text-stone-500 hover:text-white border border-stone-700 hover:border-stone-500 px-2.5 py-1 rounded transition-colors"
                      >
                        {isOpen ? 'Close' : 'Open'}
                      </button>
                      {sessions.map((s) => (
                        <button
                          key={s.id}
                          onClick={() => openOverrideModal(date, s)}
                          className="text-xs text-stone-500 hover:text-amber-400 border border-stone-700 hover:border-amber-700 px-2.5 py-1 rounded transition-colors"
                        >
                          Override {s.name}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Override Modal */}
      {overrideModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-4">
          <div className="bg-stone-900 border border-stone-700 rounded-xl p-6 w-full max-w-md">
            <h3 className="text-white font-semibold mb-1">
              Override — {overrideModal.session?.name}
            </h3>
            <p className="text-stone-500 text-xs mb-4">{overrideModal.date}</p>
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-stone-400 text-xs block mb-1">Price Override ($)</label>
                  <input
                    type="number"
                    value={overrideForm.priceOverride}
                    onChange={(e) => setOverrideForm((f) => ({ ...f, priceOverride: e.target.value }))}
                    placeholder="Leave blank to keep default"
                    className="w-full bg-stone-800 border border-stone-700 rounded px-2 py-1.5 text-white text-xs focus:outline-none focus:border-stone-500"
                  />
                </div>
                <div>
                  <label className="text-stone-400 text-xs block mb-1">Capacity Override</label>
                  <input
                    type="number"
                    value={overrideForm.capacityOverride}
                    onChange={(e) => setOverrideForm((f) => ({ ...f, capacityOverride: e.target.value }))}
                    placeholder="Leave blank to keep default"
                    className="w-full bg-stone-800 border border-stone-700 rounded px-2 py-1.5 text-white text-xs focus:outline-none focus:border-stone-500"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-stone-400 text-xs block mb-1">Start Time Override</label>
                  <input
                    type="time"
                    value={overrideForm.startTime}
                    onChange={(e) => setOverrideForm((f) => ({ ...f, startTime: e.target.value }))}
                    className="w-full bg-stone-800 border border-stone-700 rounded px-2 py-1.5 text-white text-xs focus:outline-none focus:border-stone-500"
                  />
                </div>
                <div>
                  <label className="text-stone-400 text-xs block mb-1">End Time Override</label>
                  <input
                    type="time"
                    value={overrideForm.endTime}
                    onChange={(e) => setOverrideForm((f) => ({ ...f, endTime: e.target.value }))}
                    className="w-full bg-stone-800 border border-stone-700 rounded px-2 py-1.5 text-white text-xs focus:outline-none focus:border-stone-500"
                  />
                </div>
              </div>
              <div>
                <label className="text-stone-400 text-xs block mb-1">Session Status Override</label>
                <select
                  value={overrideForm.status}
                  onChange={(e) => setOverrideForm((f) => ({ ...f, status: e.target.value }))}
                  className="w-full bg-stone-800 border border-stone-700 rounded px-2 py-1.5 text-white text-xs focus:outline-none focus:border-stone-500"
                >
                  <option value="">No status override</option>
                  <option value="open">Open (force open)</option>
                  <option value="closed">Closed (close this session only)</option>
                </select>
              </div>
              <div>
                <label className="text-stone-400 text-xs block mb-1">Notes</label>
                <input
                  type="text"
                  value={overrideForm.notes}
                  onChange={(e) => setOverrideForm((f) => ({ ...f, notes: e.target.value }))}
                  placeholder="Optional internal note"
                  className="w-full bg-stone-800 border border-stone-700 rounded px-2 py-1.5 text-white text-xs focus:outline-none focus:border-stone-500"
                />
              </div>
            </div>
            {overrideMsg && (
              <p className={`text-xs mt-3 ${overrideMsg.includes('saved') ? 'text-emerald-400' : 'text-red-400'}`}>{overrideMsg}</p>
            )}
            <div className="flex gap-2 mt-4">
              <button
                onClick={saveOverride}
                disabled={overrideSaving}
                className="flex-1 bg-amber-600 hover:bg-amber-500 disabled:opacity-50 text-white text-xs font-medium py-2 rounded transition-colors"
              >
                {overrideSaving ? 'Saving…' : 'Save Override'}
              </button>
              <button
                onClick={() => setOverrideModal(null)}
                className="flex-1 bg-stone-800 hover:bg-stone-700 text-stone-300 text-xs font-medium py-2 rounded transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
