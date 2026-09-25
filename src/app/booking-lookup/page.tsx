'use client';

import React, { useState } from 'react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { formatDisplayDate, formatSessionTime } from '@/lib/booking/bookingService';
import { formatPrice } from '@/lib/sessions/formatters';

interface BookingData {
  booking_reference: string;
  status: string;
  payment_status: string;
  session_name: string;
  date: string;
  start_time: string;
  end_time: string;
  guest_count: number;
  unit_price: number;
  total_amount: number;
  currency: string;
  hold_expires_at: string | null;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  created_at: string;
}

const STATUS_LABELS: Record<string, { label: string; color: string }> = {
  payment_pending: { label: 'Awaiting Payment', color: 'text-amber-400' },
  confirmed: { label: 'Confirmed', color: 'text-lime' },
  cancelled: { label: 'Cancelled', color: 'text-red-400' },
  expired: { label: 'Expired', color: 'text-muted-foreground' },
  completed: { label: 'Completed', color: 'text-lime' },
};

export default function BookingLookupPage() {
  const [ref, setRef] = useState('');
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [booking, setBooking] = useState<BookingData | null>(null);

  const handleLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ref.trim() || !email.trim()) return;

    setLoading(true);
    setError(null);
    setBooking(null);

    try {
      const res = await fetch(
        `/api/bookings/lookup?ref=${encodeURIComponent(ref.trim().toUpperCase())}&email=${encodeURIComponent(email.trim().toLowerCase())}`,
        { cache: 'no-store' }
      );
      const data = await res.json();

      if (!res.ok || data.error) {
        setError(
          data.error === 'not_found' ?'No booking found with that reference and email. Please check your details.' : data.message ||'Unable to find booking. Please try again.'
        );
      } else {
        setBooking(data as BookingData);
      }
    } catch {
      setError('Network error. Please check your connection and try again.');
    } finally {
      setLoading(false);
    }
  };

  const statusInfo = booking ? (STATUS_LABELS[booking.status] ?? { label: booking.status, color: 'text-muted-foreground' }) : null;

  return (
    <>
      <Header />
      <main className="min-h-screen py-20 px-4">
        <div className="max-w-lg mx-auto">
          <h1 className="font-fraunces text-3xl text-foreground font-medium mb-2 text-center">Find Your Booking</h1>
          <p className="text-muted-foreground text-center mb-10 text-sm">
            Enter your booking reference and email address to view your reservation.
          </p>

          <form onSubmit={handleLookup} className="bg-card border border-border rounded-3xl p-6 shadow-xl mb-6">
            <div className="space-y-4 mb-6">
              <div>
                <label className="text-xs font-semibold uppercase tracking-widest text-muted-foreground block mb-2">
                  Booking Reference
                </label>
                <input
                  type="text"
                  value={ref}
                  onChange={(e) => setRef(e.target.value.toUpperCase())}
                  placeholder="HRT-2026-XXXXXX"
                  className="w-full bg-background/50 border border-border rounded-2xl px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary/40 transition-colors font-mono"
                />
              </div>
              <div>
                <label className="text-xs font-semibold uppercase tracking-widest text-muted-foreground block mb-2">
                  Email Address
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="your@email.com"
                  className="w-full bg-background/50 border border-border rounded-2xl px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary/40 transition-colors"
                />
              </div>
            </div>

            {error && (
              <div className="bg-red-500/10 border border-red-500/20 rounded-2xl p-3 mb-4">
                <p className="text-sm text-red-400">{error}</p>
              </div>
            )}

            <button
              type="submit"
              disabled={loading || !ref.trim() || !email.trim()}
              className="w-full text-white font-semibold py-3.5 rounded-2xl shadow-sm flex items-center justify-center gap-2 transition-all hover:scale-105 disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:scale-100"
              style={{ background: 'linear-gradient(135deg, #7C3AED, #EC4899)' }}
            >
              {loading ? <><span className="animate-spin">⟳</span> Looking up…</> : 'Find Booking'}
            </button>
          </form>

          {booking && statusInfo && (
            <div className="bg-card border border-border rounded-3xl p-6 shadow-xl">
              <div className="flex items-center justify-between mb-5">
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Booking Reference</p>
                  <p className="font-mono text-lg font-bold text-foreground tracking-wider">{booking.booking_reference}</p>
                </div>
                <span className={`text-sm font-semibold ${statusInfo.color}`}>{statusInfo.label}</span>
              </div>

              <div className="space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Experience</span>
                  <span className="text-foreground font-medium">{booking.session_name}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Date</span>
                  <span className="text-foreground font-medium">{formatDisplayDate(booking.date)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Time</span>
                  <span className="text-foreground font-medium">
                    {formatSessionTime(booking.start_time)} – {formatSessionTime(booking.end_time)}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Guests</span>
                  <span className="text-foreground font-medium">{booking.guest_count}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Price per guest</span>
                  <span className="text-foreground font-medium">{formatPrice(booking.unit_price, booking.currency)}</span>
                </div>
                <div className="border-t border-border pt-3 flex justify-between">
                  <span className="text-foreground font-semibold">Total</span>
                  <span className="text-foreground font-bold text-lg">{formatPrice(booking.total_amount, booking.currency)}</span>
                </div>
              </div>

              <div className="mt-5 pt-5 border-t border-border space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Name</span>
                  <span className="text-foreground">{booking.customer_name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Email</span>
                  <span className="text-foreground">{booking.customer_email}</span>
                </div>
              </div>

              {booking.status === 'payment_pending' && (
                <div className="mt-5 bg-amber-500/10 border border-amber-500/20 rounded-2xl p-3">
                  <p className="text-xs text-amber-400 font-semibold">Payment pending</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    Your seats are temporarily reserved. Payment processing will be available shortly.
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}
