'use client';

import { useEffect, useState, useCallback } from 'react';

interface SessionAvail {
  session_name?: string;
  session_slug?: string;
  start_time?: string;
  end_time?: string;
  effective_capacity?: number;
  confirmed_guests?: number;
  active_hold_guests?: number;
  remaining_guests?: number;
  effective_price?: number;
  currency?: string;
  availability_status?: string;
  bookable?: boolean;
  error?: string;
  message?: string;
}

interface DashboardData {
  today: string;
  morning: SessionAvail;
  evening: SessionAvail;
  today_revenue: number;
  upcoming_bookings: number;
  payment_pending: number;
}

function SessionCard({ session, label }: { session: SessionAvail; label: string }) {
  if (!session || session.error) {
    return (
      <div className="bg-stone-900 border border-stone-800 rounded-xl p-5">
        <div className="text-stone-400 text-sm font-medium mb-1">{label}</div>
        <div className="text-stone-600 text-xs">{session?.message || 'No data for today'}</div>
      </div>
    );
  }

  const booked = (session.effective_capacity || 0) - (session.remaining_guests || 0);
  const pct = session.effective_capacity ? Math.round((booked / session.effective_capacity) * 100) : 0;
  const isSoldOut = session.availability_status === 'sold_out';

  return (
    <div className="bg-stone-900 border border-stone-800 rounded-xl p-5">
      <div className="flex items-center justify-between mb-4">
        <div className="text-white text-sm font-semibold">{session.session_name || label}</div>
        <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${isSoldOut ? 'bg-red-950 text-red-400' : 'bg-emerald-950 text-emerald-400'}`}>
          {isSoldOut ? 'Sold Out' : 'Available'}
        </span>
      </div>
      <div className="space-y-2.5">
        <div className="flex justify-between text-xs">
          <span className="text-stone-500">Booked</span>
          <span className="text-white font-medium">{booked} / {session.effective_capacity}</span>
        </div>
        <div className="w-full bg-stone-800 rounded-full h-1.5">
          <div
            className={`h-1.5 rounded-full transition-all ${isSoldOut ? 'bg-red-500' : 'bg-amber-500'}`}
            style={{ width: `${pct}%` }}
          />
        </div>
        <div className="flex justify-between text-xs">
          <span className="text-stone-500">Available</span>
          <span className="text-stone-300">{session.remaining_guests}</span>
        </div>
        <div className="flex justify-between text-xs">
          <span className="text-stone-500">Time</span>
          <span className="text-stone-300">{session.start_time} – {session.end_time}</span>
        </div>
        <div className="flex justify-between text-xs">
          <span className="text-stone-500">Price</span>
          <span className="text-stone-300">{session.currency} {session.effective_price}</span>
        </div>
        {(session.active_hold_guests || 0) > 0 && (
          <div className="flex justify-between text-xs">
            <span className="text-stone-500">Active holds</span>
            <span className="text-amber-400">{session.active_hold_guests}</span>
          </div>
        )}
      </div>
    </div>
  );
}

function StatCard({ label, value, sub }: { label: string; value: string | number; sub?: string }) {
  return (
    <div className="bg-stone-900 border border-stone-800 rounded-xl p-5">
      <div className="text-stone-500 text-xs mb-1">{label}</div>
      <div className="text-white text-2xl font-semibold">{value}</div>
      {sub && <div className="text-stone-600 text-xs mt-0.5">{sub}</div>}
    </div>
  );
}

export default function AdminDashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    try {
      const res = await fetch('/api/admin/dashboard');
      if (!res.ok) throw new Error('Failed to load dashboard');
      const json = await res.json();
      setData(json);
    } catch {
      setError('Unable to load dashboard data.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const todayLabel = data?.today
    ? new Date(data.today + 'T00:00:00').toLocaleDateString('en-IN', {
        weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
        timeZone: 'Asia/Kolkata',
      })
    : '';

  const morningBooked = data?.morning && !data.morning.error
    ? (data.morning.effective_capacity || 0) - (data.morning.remaining_guests || 0)
    : 0;
  const eveningBooked = data?.evening && !data.evening.error
    ? (data.evening.effective_capacity || 0) - (data.evening.remaining_guests || 0)
    : 0;
  const dailyTotal = morningBooked + eveningBooked;

  return (
    <div className="max-w-5xl">
      <div className="mb-6">
        <h1 className="text-white text-xl font-semibold">Dashboard</h1>
        {todayLabel && <p className="text-stone-500 text-sm mt-0.5">{todayLabel}</p>}
      </div>

      {loading && (
        <div className="text-stone-500 text-sm">Loading…</div>
      )}

      {error && (
        <div className="bg-red-950/50 border border-red-800 rounded-lg px-4 py-3 text-red-400 text-sm mb-6">
          {error}
        </div>
      )}

      {data && (
        <>
          {/* Today's sessions */}
          <div className="mb-6">
            <h2 className="text-stone-400 text-xs uppercase tracking-widest mb-3">Today</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <SessionCard session={data.morning} label="Morning" />
              <SessionCard session={data.evening} label="Evening" />
            </div>
            <div className="mt-3 bg-stone-900 border border-stone-800 rounded-xl px-5 py-3 flex items-center justify-between">
              <span className="text-stone-400 text-sm">Daily total guests</span>
              <span className="text-white font-semibold">{dailyTotal} confirmed</span>
            </div>
          </div>

          {/* Stats */}
          <div className="mb-6">
            <h2 className="text-stone-400 text-xs uppercase tracking-widest mb-3">Overview</h2>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <StatCard
                label="Today's Revenue"
                value={`$${Number(data.today_revenue).toFixed(2)}`}
                sub="Confirmed bookings"
              />
              <StatCard
                label="Upcoming Bookings"
                value={data.upcoming_bookings}
                sub="Future confirmed"
              />
              <StatCard
                label="Payment Pending"
                value={data.payment_pending}
                sub="Active holds"
              />
              <StatCard
                label="Daily Capacity"
                value={`${dailyTotal} / ${(data.morning?.effective_capacity || 0) + (data.evening?.effective_capacity || 0)}`}
                sub="Morning + Evening"
              />
            </div>
          </div>

          {/* Quick links */}
          <div>
            <h2 className="text-stone-400 text-xs uppercase tracking-widest mb-3">Quick Actions</h2>
            <div className="flex flex-wrap gap-3">
              <a href="/admin/bookings?action=create" className="bg-amber-700 hover:bg-amber-600 text-white text-sm px-4 py-2 rounded-md transition-colors">
                + New Booking
              </a>
              <a href="/admin/sessions" className="bg-stone-800 hover:bg-stone-700 text-stone-300 text-sm px-4 py-2 rounded-md transition-colors">
                Session Settings
              </a>
              <a href="/admin/calendar" className="bg-stone-800 hover:bg-stone-700 text-stone-300 text-sm px-4 py-2 rounded-md transition-colors">
                Operating Calendar
              </a>
              <a href="/admin/bookings" className="bg-stone-800 hover:bg-stone-700 text-stone-300 text-sm px-4 py-2 rounded-md transition-colors">
                All Bookings
              </a>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
