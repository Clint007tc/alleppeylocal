'use client';

import { useEffect, useState, useCallback } from 'react';

interface Booking {
  id: string;
  booking_reference: string;
  status: string;
  payment_status: string;
  guest_count: number;
  unit_price: number;
  total_amount: number;
  currency: string;
  source: string;
  created_at: string;
  customers: { full_name: string; email: string; phone: string; country?: string } | null;
  sessions: { name: string; slug: string } | null;
  operating_dates: { operating_date: string } | null;
  internal_notes?: string;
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

const STATUS_COLORS: Record<string, string> = {
  confirmed: 'bg-emerald-950 text-emerald-400',
  payment_pending: 'bg-amber-950 text-amber-400',
  cancelled: 'bg-red-950 text-red-400',
  expired: 'bg-stone-800 text-stone-500',
  completed: 'bg-blue-950 text-blue-400',
  no_show: 'bg-orange-950 text-orange-400',
  pending: 'bg-stone-800 text-stone-400',
};

function CreateBookingModal({ sessions, onClose, onCreated }: {
  sessions: Session[];
  onClose: () => void;
  onCreated: () => void;
}) {
  const [form, setForm] = useState({
    date: '', session: '', guestCount: 1,
    customerName: '', customerEmail: '', customerPhone: '', country: '', notes: '', confirm: false,
  });
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMsg('');
    const res = await fetch('/api/admin/bookings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...form }),
    });
    const data = await res.json();
    setSaving(false);
    if (!res.ok || data.error) {
      setMsg(data.message || data.error || 'Failed to create booking');
      return;
    }
    setMsg(`Booking created: ${data.booking_reference}`);
    setTimeout(() => { onCreated(); onClose(); }, 1200);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-4 overflow-y-auto py-8">
      <div className="bg-stone-900 border border-stone-700 rounded-xl p-6 w-full max-w-lg">
        <h3 className="text-white font-semibold mb-4">Create Manual Booking</h3>
        <form onSubmit={handleSubmit} className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-stone-400 text-xs block mb-1">Date</label>
              <input type="date" required value={form.date}
                onChange={(e) => setForm((f) => ({ ...f, date: e.target.value }))}
                className="w-full bg-stone-800 border border-stone-700 rounded px-3 py-2 text-white text-sm focus:outline-none focus:border-amber-600" />
            </div>
            <div>
              <label className="text-stone-400 text-xs block mb-1">Session</label>
              <select required value={form.session}
                onChange={(e) => setForm((f) => ({ ...f, session: e.target.value }))}
                className="w-full bg-stone-800 border border-stone-700 rounded px-3 py-2 text-white text-sm focus:outline-none focus:border-amber-600">
                <option value="">Select…</option>
                {sessions.map((s) => <option key={s.id} value={s.slug}>{s.name}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label className="text-stone-400 text-xs block mb-1">Guests</label>
            <input type="number" min={1} max={20} required value={form.guestCount}
              onChange={(e) => setForm((f) => ({ ...f, guestCount: Number(e.target.value) }))}
              className="w-full bg-stone-800 border border-stone-700 rounded px-3 py-2 text-white text-sm focus:outline-none focus:border-amber-600" />
          </div>
          <div>
            <label className="text-stone-400 text-xs block mb-1">Customer Name</label>
            <input type="text" required value={form.customerName}
              onChange={(e) => setForm((f) => ({ ...f, customerName: e.target.value }))}
              className="w-full bg-stone-800 border border-stone-700 rounded px-3 py-2 text-white text-sm focus:outline-none focus:border-amber-600" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-stone-400 text-xs block mb-1">Email</label>
              <input type="email" required value={form.customerEmail}
                onChange={(e) => setForm((f) => ({ ...f, customerEmail: e.target.value }))}
                className="w-full bg-stone-800 border border-stone-700 rounded px-3 py-2 text-white text-sm focus:outline-none focus:border-amber-600" />
            </div>
            <div>
              <label className="text-stone-400 text-xs block mb-1">Phone</label>
              <input type="tel" required value={form.customerPhone}
                onChange={(e) => setForm((f) => ({ ...f, customerPhone: e.target.value }))}
                className="w-full bg-stone-800 border border-stone-700 rounded px-3 py-2 text-white text-sm focus:outline-none focus:border-amber-600" />
            </div>
          </div>
          <div>
            <label className="text-stone-400 text-xs block mb-1">Country</label>
            <input type="text" value={form.country}
              onChange={(e) => setForm((f) => ({ ...f, country: e.target.value }))}
              className="w-full bg-stone-800 border border-stone-700 rounded px-3 py-2 text-white text-sm focus:outline-none focus:border-amber-600" />
          </div>
          <div>
            <label className="text-stone-400 text-xs block mb-1">Notes</label>
            <textarea value={form.notes} rows={2}
              onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))}
              className="w-full bg-stone-800 border border-stone-700 rounded px-3 py-2 text-white text-sm focus:outline-none focus:border-amber-600 resize-none" />
          </div>
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={form.confirm}
              onChange={(e) => setForm((f) => ({ ...f, confirm: e.target.checked }))}
              className="rounded border-stone-600" />
            <span className="text-stone-400 text-xs">Mark as confirmed immediately</span>
          </label>

          {msg && (
            <div className={`text-xs px-3 py-2 rounded ${msg.includes('created') ? 'bg-emerald-950 text-emerald-400' : 'bg-red-950 text-red-400'}`}>{msg}</div>
          )}

          <div className="flex gap-3 pt-2">
            <button type="submit" disabled={saving}
              className="flex-1 bg-amber-700 hover:bg-amber-600 text-white text-sm py-2 rounded-md disabled:opacity-50">
              {saving ? 'Creating…' : 'Create Booking'}
            </button>
            <button type="button" onClick={onClose}
              className="flex-1 bg-stone-800 hover:bg-stone-700 text-stone-300 text-sm py-2 rounded-md">
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function BookingDetailModal({ bookingId, onClose, onRefresh }: { bookingId: string; onClose: () => void; onRefresh: () => void }) {
  const [booking, setBooking] = useState<Record<string, unknown> | null>(null);
  const [loading, setLoading] = useState(true);
  const [action, setAction] = useState('');
  const [notes, setNotes] = useState('');
  const [reason, setReason] = useState('');
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    fetch(`/api/admin/bookings/${bookingId}`)
      .then((r) => r.json())
      .then((d) => { setBooking(d.booking); setLoading(false); });
  }, [bookingId]);

  const doAction = async () => {
    setSaving(true);
    setMsg('');
    const body: Record<string, unknown> = { action };
    if (action === 'cancel') body.reason = reason;
    if (action === 'update_status') body.status = action === 'update_status' ? notes : undefined;
    if (action === 'add_notes') body.notes = notes;

    const res = await fetch(`/api/admin/bookings/${bookingId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    const data = await res.json();
    setSaving(false);
    if (!res.ok || data.error) { setMsg(data.message || 'Action failed'); return; }
    setMsg('Done');
    setTimeout(() => { onRefresh(); onClose(); }, 600);
  };

  const b = booking as Record<string, unknown> | null;
  const customer = b?.customers as Record<string, string> | null;
  const session = b?.sessions as Record<string, string> | null;
  const opDate = b?.operating_dates as Record<string, string> | null;
  const payments = b?.payments as Record<string, unknown>[] | null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-4 overflow-y-auto py-8">
      <div className="bg-stone-900 border border-stone-700 rounded-xl p-6 w-full max-w-lg">
        {loading ? (
          <div className="text-stone-500 text-sm">Loading…</div>
        ) : b ? (
          <>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-white font-semibold">{b.booking_reference as string}</h3>
              <span className={`text-xs px-2 py-0.5 rounded-full ${STATUS_COLORS[b.status as string] || 'bg-stone-800 text-stone-400'}`}>
                {b.status as string}
              </span>
            </div>
            <div className="space-y-1.5 text-xs mb-4">
              <div className="flex justify-between"><span className="text-stone-500">Customer</span><span className="text-stone-300">{customer?.full_name}</span></div>
              <div className="flex justify-between"><span className="text-stone-500">Email</span><span className="text-stone-300">{customer?.email}</span></div>
              <div className="flex justify-between"><span className="text-stone-500">Phone</span><span className="text-stone-300">{customer?.phone}</span></div>
              <div className="flex justify-between"><span className="text-stone-500">Date</span><span className="text-stone-300">{opDate?.operating_date}</span></div>
              <div className="flex justify-between"><span className="text-stone-500">Session</span><span className="text-stone-300">{session?.name}</span></div>
              <div className="flex justify-between"><span className="text-stone-500">Guests</span><span className="text-stone-300">{b.guest_count as number}</span></div>
              <div className="flex justify-between"><span className="text-stone-500">Total</span><span className="text-white font-medium">{b.currency as string} {b.total_amount as number}</span></div>
              <div className="flex justify-between"><span className="text-stone-500">Payment</span><span className="text-stone-300">{b.payment_status as string}</span></div>
              <div className="flex justify-between"><span className="text-stone-500">Source</span><span className="text-stone-300">{b.source as string}</span></div>
              {payments && payments.length > 0 && (
                <>
                  <div className="flex justify-between"><span className="text-stone-500">Provider</span><span className="text-stone-300">{payments[0].provider as string}</span></div>
                  {payments[0].provider_order_id && <div className="flex justify-between"><span className="text-stone-500">Order ID</span><span className="text-stone-300 truncate max-w-[180px]">{payments[0].provider_order_id as string}</span></div>}
                </>
              )}
              {b.internal_notes && <div className="flex justify-between"><span className="text-stone-500">Notes</span><span className="text-stone-300">{b.internal_notes as string}</span></div>}
            </div>

            {/* Actions */}
            <div className="border-t border-stone-800 pt-4">
              <div className="flex flex-wrap gap-2 mb-3">
                {['confirmed', 'completed', 'no_show'].map((s) => (
                  <button key={s} onClick={() => setAction(action === `status_${s}` ? '' : `status_${s}`)}
                    className={`text-xs px-2.5 py-1 rounded border transition-colors ${action === `status_${s}` ? 'border-amber-600 text-amber-400' : 'border-stone-700 text-stone-400 hover:border-stone-500'}`}>
                    Mark {s.replace('_', ' ')}
                  </button>
                ))}
                <button onClick={() => setAction(action === 'cancel' ? '' : 'cancel')}
                  className={`text-xs px-2.5 py-1 rounded border transition-colors ${action === 'cancel' ? 'border-red-700 text-red-400' : 'border-stone-700 text-stone-400 hover:border-red-800'}`}>
                  Cancel
                </button>
                <button onClick={() => setAction(action === 'add_notes' ? '' : 'add_notes')}
                  className={`text-xs px-2.5 py-1 rounded border transition-colors ${action === 'add_notes' ? 'border-amber-600 text-amber-400' : 'border-stone-700 text-stone-400 hover:border-stone-500'}`}>
                  Add Notes
                </button>
              </div>

              {action.startsWith('status_') && (
                <div className="mb-3">
                  <input type="text" placeholder="Optional notes" value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="w-full bg-stone-800 border border-stone-700 rounded px-3 py-2 text-white text-sm focus:outline-none" />
                </div>
              )}
              {action === 'cancel' && (
                <div className="mb-3">
                  <input type="text" placeholder="Cancellation reason" value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    className="w-full bg-stone-800 border border-stone-700 rounded px-3 py-2 text-white text-sm focus:outline-none" />
                </div>
              )}
              {action === 'add_notes' && (
                <div className="mb-3">
                  <textarea rows={2} placeholder="Internal notes" value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="w-full bg-stone-800 border border-stone-700 rounded px-3 py-2 text-white text-sm focus:outline-none resize-none" />
                </div>
              )}

              {msg && <div className={`text-xs mb-2 ${msg === 'Done' ? 'text-emerald-400' : 'text-red-400'}`}>{msg}</div>}

              {action && (
                <button onClick={doAction} disabled={saving}
                  className="w-full bg-amber-700 hover:bg-amber-600 text-white text-sm py-2 rounded-md disabled:opacity-50 mb-2">
                  {saving ? 'Saving…' : 'Confirm Action'}
                </button>
              )}
            </div>
          </>
        ) : (
          <div className="text-stone-500 text-sm">Booking not found.</div>
        )}
        <button onClick={onClose} className="w-full mt-2 bg-stone-800 hover:bg-stone-700 text-stone-300 text-sm py-2 rounded-md">
          Close
        </button>
      </div>
    </div>
  );
}

export default function AdminBookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [sessions, setSessions] = useState<Session[]>([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [showCreate, setShowCreate] = useState(false);
  const [detailId, setDetailId] = useState<string | null>(null);

  const [filters, setFilters] = useState({
    date: '', session: '', status: '', payment: '', source: '', search: '',
  });

  const buildQuery = useCallback(() => {
    const p = new URLSearchParams({ page: String(page) });
    if (filters.date) p.set('date', filters.date);
    if (filters.session) p.set('session', filters.session);
    if (filters.status) p.set('status', filters.status);
    if (filters.payment) p.set('payment', filters.payment);
    if (filters.source) p.set('source', filters.source);
    if (filters.search) p.set('search', filters.search);
    return p.toString();
  }, [filters, page]);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [bRes, sRes] = await Promise.all([
        fetch(`/api/admin/bookings?${buildQuery()}`),
        fetch('/api/admin/sessions'),
      ]);
      const [bData, sData] = await Promise.all([bRes.json(), sRes.json()]);
      setBookings(bData.bookings || []);
      setTotal(bData.total || 0);
      setSessions(sData.sessions || []);
    } catch {
      // silent
    } finally {
      setLoading(false);
    }
  }, [buildQuery]);

  useEffect(() => { load(); }, [load]);

  const handleFilterChange = (key: string, val: string) => {
    setFilters((f) => ({ ...f, [key]: val }));
    setPage(1);
  };

  return (
    <div className="max-w-6xl">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-white text-xl font-semibold">Bookings</h1>
          <p className="text-stone-500 text-sm mt-0.5">{total} total</p>
        </div>
        <button
          onClick={() => setShowCreate(true)}
          className="bg-amber-700 hover:bg-amber-600 text-white text-sm px-4 py-2 rounded-md transition-colors"
        >
          + New Booking
        </button>
      </div>

      {/* Filters */}
      <div className="bg-stone-900 border border-stone-800 rounded-xl p-4 mb-4">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          <input type="text" placeholder="Search…" value={filters.search}
            onChange={(e) => handleFilterChange('search', e.target.value)}
            className="bg-stone-800 border border-stone-700 rounded px-3 py-1.5 text-white text-xs focus:outline-none col-span-2 sm:col-span-1" />
          <input type="date" value={filters.date}
            onChange={(e) => handleFilterChange('date', e.target.value)}
            className="bg-stone-800 border border-stone-700 rounded px-3 py-1.5 text-white text-xs focus:outline-none" />
          <select value={filters.session} onChange={(e) => handleFilterChange('session', e.target.value)}
            className="bg-stone-800 border border-stone-700 rounded px-3 py-1.5 text-white text-xs focus:outline-none">
            <option value="">All sessions</option>
            {sessions.map((s) => <option key={s.id} value={s.slug}>{s.name}</option>)}
          </select>
          <select value={filters.status} onChange={(e) => handleFilterChange('status', e.target.value)}
            className="bg-stone-800 border border-stone-700 rounded px-3 py-1.5 text-white text-xs focus:outline-none">
            <option value="">All statuses</option>
            {['confirmed', 'payment_pending', 'cancelled', 'expired', 'completed', 'no_show'].map((s) => (
              <option key={s} value={s}>{s.replace('_', ' ')}</option>
            ))}
          </select>
          <select value={filters.payment} onChange={(e) => handleFilterChange('payment', e.target.value)}
            className="bg-stone-800 border border-stone-700 rounded px-3 py-1.5 text-white text-xs focus:outline-none">
            <option value="">All payments</option>
            {['unpaid', 'captured', 'failed'].map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
          <select value={filters.source} onChange={(e) => handleFilterChange('source', e.target.value)}
            className="bg-stone-800 border border-stone-700 rounded px-3 py-1.5 text-white text-xs focus:outline-none">
            <option value="">All sources</option>
            {['direct', 'admin', 'whatsapp'].map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="bg-stone-900 border border-stone-800 rounded-xl overflow-hidden">
        {loading ? (
          <div className="px-5 py-8 text-stone-500 text-sm">Loading…</div>
        ) : bookings.length === 0 ? (
          <div className="px-5 py-8 text-stone-500 text-sm">No bookings found.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-stone-800">
                  {['Reference', 'Customer', 'Date', 'Session', 'Guests', 'Total', 'Payment', 'Status', 'Source', ''].map((h) => (
                    <th key={h} className="text-left text-stone-500 font-medium px-4 py-3">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {bookings.map((b) => (
                  <tr key={b.id} className="border-b border-stone-800/50 hover:bg-stone-800/30 transition-colors">
                    <td className="px-4 py-3 text-amber-400 font-mono">{b.booking_reference}</td>
                    <td className="px-4 py-3">
                      <div className="text-stone-300">{b.customers?.full_name}</div>
                      <div className="text-stone-600">{b.customers?.email}</div>
                    </td>
                    <td className="px-4 py-3 text-stone-400">{b.operating_dates?.operating_date}</td>
                    <td className="px-4 py-3 text-stone-400">{b.sessions?.name}</td>
                    <td className="px-4 py-3 text-stone-300">{b.guest_count}</td>
                    <td className="px-4 py-3 text-white font-medium">{b.currency} {b.total_amount}</td>
                    <td className="px-4 py-3">
                      <span className={`px-1.5 py-0.5 rounded text-xs ${b.payment_status === 'captured' ? 'bg-emerald-950 text-emerald-400' : 'bg-stone-800 text-stone-400'}`}>
                        {b.payment_status}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`px-1.5 py-0.5 rounded text-xs ${STATUS_COLORS[b.status] || 'bg-stone-800 text-stone-400'}`}>
                        {b.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-stone-500">{b.source}</td>
                    <td className="px-4 py-3">
                      <button onClick={() => setDetailId(b.id)} className="text-stone-500 hover:text-amber-400 text-xs">
                        View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Pagination */}
      {total > 20 && (
        <div className="flex items-center justify-between mt-4">
          <span className="text-stone-500 text-xs">Page {page}</span>
          <div className="flex gap-2">
            <button disabled={page === 1} onClick={() => setPage((p) => p - 1)}
              className="text-xs text-stone-400 hover:text-white disabled:opacity-30 px-3 py-1 border border-stone-700 rounded">
              Prev
            </button>
            <button disabled={page * 20 >= total} onClick={() => setPage((p) => p + 1)}
              className="text-xs text-stone-400 hover:text-white disabled:opacity-30 px-3 py-1 border border-stone-700 rounded">
              Next
            </button>
          </div>
        </div>
      )}

      {showCreate && (
        <CreateBookingModal sessions={sessions} onClose={() => setShowCreate(false)} onCreated={load} />
      )}
      {detailId && (
        <BookingDetailModal bookingId={detailId} onClose={() => setDetailId(null)} onRefresh={load} />
      )}
    </div>
  );
}
