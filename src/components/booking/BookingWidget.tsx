'use client';

import React, { useState, useEffect, useCallback } from 'react';
import type { SessionConfig } from '@/lib/sessions/types';
import type { AvailabilityResult, BookingHoldResult, BookingFormData, BookingStep } from '@/lib/booking/types';
import {
  fetchAvailability,
  formatSessionTime,
  formatSessionPrice,
  formatDisplayDate,
  getTodayString,
  addDays,
} from '@/lib/booking/bookingService';
import { formatPrice } from '@/lib/sessions/formatters';

interface BookingWidgetProps {
  session: SessionConfig | null;
  sessionType: 'morning' | 'evening';
}

const HOLD_DURATION_SECONDS = 600; // 10 minutes

export default function BookingWidget({ session, sessionType }: BookingWidgetProps) {
  const [step, setStep] = useState<BookingStep>('date');
  const [formData, setFormData] = useState<BookingFormData>({
    date: '',
    session: sessionType,
    guestCount: 1,
    customerName: '',
    customerEmail: '',
    customerPhone: '',
    country: '',
    notes: '',
  });
  const [availability, setAvailability] = useState<AvailabilityResult | null>(null);
  const [availLoading, setAvailLoading] = useState(false);
  const [availError, setAvailError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [confirmation, setConfirmation] = useState<BookingHoldResult | null>(null);
  const [holdSecondsLeft, setHoldSecondsLeft] = useState<number>(HOLD_DURATION_SECONDS);
  const [calendarDates, setCalendarDates] = useState<string[]>([]);
  const [calendarLoading, setCalendarLoading] = useState(false);
  const [calendarError, setCalendarError] = useState(false);

  const maxGuests = availability?.remaining_guests ?? session?.capacity ?? 10;
  const priceLabel = session ? formatSessionPrice(session.price, session.currency) : null;
  const timeRange = session
    ? `${formatSessionTime(session.startTime)} – ${formatSessionTime(session.endTime)}`
    : null;

  // Load available dates for the calendar (next 60 days with open operating dates)
  useEffect(() => {
    if (step !== 'date') return;
    setCalendarLoading(true);
    setCalendarError(false);
    const today = getTodayString();
    const endDate = addDays(today, 60);
    fetch(`/api/availability?start_date=${today}&end_date=${endDate}`, { cache: 'no-store' })
      .then((r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return r.json();
      })
      .then((data) => {
        if (!Array.isArray(data)) {
          // API returned an error object
          console.error('[BookingWidget] availability range error:', data);
          setCalendarError(true);
          setCalendarDates([]);
          return;
        }
        // Handle both response shapes:
        // Shape A (migration 2): { date, sessions: AvailabilityResult[] }
        // Shape B (migration 3): { date, morning: AvailabilityResult, evening: AvailabilityResult }
        const bookable = data
          .filter((day: Record<string, unknown>) => {
            const dateStr = day.date as string;
            if (!dateStr) return false;

            // Shape B: { morning, evening } — used by the current DB (migration 3 overwrites migration 2)
            if (day.morning !== undefined || day.evening !== undefined) {
              const sessionData = day[sessionType] as Record<string, unknown> | undefined;
              return sessionData && sessionData.bookable === true;
            }

            // Shape A: { sessions: [...] }
            const sessions = day.sessions as Array<Record<string, unknown>> | undefined;
            if (Array.isArray(sessions)) {
              return sessions.some(
                (s) => s.session_slug === sessionType && s.bookable === true
              );
            }

            return false;
          })
          .map((day: Record<string, unknown>) => day.date as string);
        setCalendarDates(bookable);
      })
      .catch((err) => {
        console.error('[BookingWidget] failed to load calendar dates:', err);
        setCalendarError(true);
        setCalendarDates([]);
      })
      .finally(() => setCalendarLoading(false));
  }, [step, sessionType]);

  // Fetch availability when date is selected
  const checkAvailability = useCallback(
    async (date: string) => {
      setAvailLoading(true);
      setAvailError(null);
      setAvailability(null);
      const result = await fetchAvailability(date, sessionType);
      if (!result) {
        setAvailError('Unable to check availability. Please try again.');
      } else if (result.error) {
        setAvailError(result.message || 'This date is not available.');
      } else {
        setAvailability(result);
        if (!result.bookable) {
          setAvailError(
            result.availability_status === 'sold_out' ?'This session is sold out for the selected date.' : result.message ||'This session is not available on this date.'
          );
        }
      }
      setAvailLoading(false);
    },
    [sessionType]
  );

  // Hold countdown timer
  useEffect(() => {
    if (!confirmation?.hold_expires_at) return;
    const expiresAt = new Date(confirmation.hold_expires_at).getTime();
    const tick = () => {
      const remaining = Math.max(0, Math.floor((expiresAt - Date.now()) / 1000));
      setHoldSecondsLeft(remaining);
    };
    tick();
    const interval = setInterval(tick, 1000);
    return () => clearInterval(interval);
  }, [confirmation?.hold_expires_at]);

  const handleDateSelect = (date: string) => {
    setFormData((prev) => ({ ...prev, date }));
    checkAvailability(date);
  };

  const handleGuestChange = (delta: number) => {
    const max = availability?.remaining_guests ?? session?.capacity ?? 10;
    setFormData((prev) => ({
      ...prev,
      guestCount: Math.min(max, Math.max(1, prev.guestCount + delta)),
    }));
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    setSubmitError(null);

    try {
      const res = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          date: formData.date,
          session: formData.session,
          guestCount: formData.guestCount,
          customerName: formData.customerName,
          customerEmail: formData.customerEmail,
          customerPhone: formData.customerPhone,
          country: formData.country || undefined,
          notes: formData.notes || undefined,
        }),
      });

      const data: BookingHoldResult = await res.json();

      if (!res.ok || data.error) {
        const errorMessages: Record<string, string> = {
          sold_out: 'Sorry, this session is now fully booked. Please choose another date or session.',
          insufficient_seats: data.message || 'Those seats were just taken. Please select a smaller group size.',
          date_closed: 'This date is not available for booking.',
          session_inactive: 'This session is not currently active.',
          no_operating_date: 'No availability found for this date.',
          past_date: 'Cannot book for past dates.',
          server_error: 'An unexpected error occurred. Please try again.',
        };
        setSubmitError(errorMessages[data.error || ''] || data.message || 'Booking failed. Please try again.');
        setSubmitting(false);
        return;
      }

      setConfirmation(data);
      setStep('confirmation');
    } catch {
      setSubmitError('Network error. Please check your connection and try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const resetBooking = () => {
    setStep('date');
    setFormData({
      date: '',
      session: sessionType,
      guestCount: 1,
      customerName: '',
      customerEmail: '',
      customerPhone: '',
      country: '',
      notes: '',
    });
    setAvailability(null);
    setAvailError(null);
    setSubmitError(null);
    setConfirmation(null);
  };

  // Session unavailable states
  if (session !== null && !session.active) {
    return (
      <div className="bg-card border border-border rounded-3xl p-5 sm:p-6 shadow-xl">
        <div className="text-center py-8">
          <p className="text-lg font-fraunces text-foreground mb-2">Currently Unavailable</p>
          <p className="text-sm text-muted-foreground">
            This experience is not currently available for booking. Please check back soon.
          </p>
        </div>
      </div>
    );
  }

  if (session === null) {
    return (
      <div className="bg-card border border-border rounded-3xl p-5 sm:p-6 shadow-xl">
        <div className="text-center py-8">
          <p className="text-lg font-fraunces text-foreground mb-2">Session Unavailable</p>
          <p className="text-sm text-muted-foreground">
            Session information is currently unavailable. Please contact us via WhatsApp.
          </p>
          <a
            href="https://wa.me/919774412301"
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 inline-flex items-center gap-2 text-white font-semibold py-3 px-6 rounded-2xl transition-all hover:scale-105"
            style={{ background: 'linear-gradient(135deg, #7C3AED, #EC4899)' }}
          >
            <span>💬</span> Contact via WhatsApp
          </a>
        </div>
      </div>
    );
  }

  // ─── CONFIRMATION STEP ───────────────────────────────────────────────────────
  if (step === 'confirmation' && confirmation) {
    const mins = Math.floor(holdSecondsLeft / 60);
    const secs = holdSecondsLeft % 60;
    const holdExpired = holdSecondsLeft <= 0;

    return (
      <div className="bg-card border border-border rounded-3xl p-5 sm:p-6 shadow-xl">
        <div className="text-center mb-6">
          <div className="w-14 h-14 rounded-full bg-lime/10 border border-lime/30 flex items-center justify-center mx-auto mb-3">
            <span className="text-2xl">✓</span>
          </div>
          <h3 className="font-fraunces text-xl text-foreground font-medium mb-1">Seats Reserved!</h3>
          <p className="text-sm text-muted-foreground">Your booking reference:</p>
          <p className="font-mono text-lg font-bold text-foreground mt-1 tracking-wider">
            {confirmation.booking_reference}
          </p>
        </div>

        {/* Hold countdown */}
        <div className={`rounded-2xl p-4 mb-5 text-center ${holdExpired ? 'bg-red-500/10 border border-red-500/20' : 'bg-amber-500/10 border border-amber-500/20'}`}>
          {holdExpired ? (
            <p className="text-sm font-semibold text-red-400">Hold expired — please book again</p>
          ) : (
            <>
              <p className="text-xs text-muted-foreground mb-1">Seats temporarily reserved for</p>
              <p className="text-2xl font-mono font-bold text-foreground">
                {String(mins).padStart(2, '0')}:{String(secs).padStart(2, '0')}
              </p>
              <p className="text-xs text-muted-foreground mt-1">Complete payment before time runs out</p>
            </>
          )}
        </div>

        {/* Booking summary */}
        <div className="space-y-3 mb-5">
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Experience</span>
            <span className="text-foreground font-medium">{confirmation.session_name}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Date</span>
            <span className="text-foreground font-medium">{formatDisplayDate(confirmation.date)}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Time</span>
            <span className="text-foreground font-medium">
              {formatSessionTime(confirmation.start_time)} – {formatSessionTime(confirmation.end_time)}
            </span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Guests</span>
            <span className="text-foreground font-medium">{confirmation.guest_count}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Price per guest</span>
            <span className="text-foreground font-medium">
              {formatPrice(confirmation.unit_price, confirmation.currency)}
            </span>
          </div>
          <div className="border-t border-border pt-3 flex justify-between">
            <span className="text-foreground font-semibold">Total</span>
            <span className="text-foreground font-bold text-lg">
              {formatPrice(confirmation.total_amount, confirmation.currency)}
            </span>
          </div>
        </div>

        {/* Payment placeholder */}
        <button
          disabled
          className="w-full text-white font-semibold py-3.5 rounded-2xl mb-3 opacity-60 cursor-not-allowed flex items-center justify-center gap-2"
          style={{ background: 'linear-gradient(135deg, #7C3AED, #EC4899)' }}
        >
          Proceed to Payment — Coming Soon
        </button>

        <p className="text-xs text-muted-foreground text-center mb-4">
          Payment processing will be available shortly. Your seats are held for 10 minutes.
        </p>

        <button
          onClick={resetBooking}
          className="w-full border border-border text-foreground font-medium py-3 rounded-2xl hover:bg-foreground/5 transition-colors text-sm"
        >
          Make Another Booking
        </button>
      </div>
    );
  }

  // ─── REVIEW STEP ─────────────────────────────────────────────────────────────
  if (step === 'review') {
    const effectivePrice = availability?.effective_price ?? session.price;
    const total = effectivePrice * formData.guestCount;

    return (
      <div className="bg-card border border-border rounded-3xl p-5 sm:p-6 shadow-xl">
        <button onClick={() => setStep('details')} className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-5 transition-colors">
          ← Back
        </button>
        <h3 className="font-fraunces text-lg text-foreground font-medium mb-5">Review Your Booking</h3>

        <div className="space-y-3 mb-5">
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Experience</span>
            <span className="text-foreground font-medium">{session.name}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Date</span>
            <span className="text-foreground font-medium">{formatDisplayDate(formData.date)}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Time</span>
            <span className="text-foreground font-medium">
              {availability
                ? `${formatSessionTime(availability.start_time)} – ${formatSessionTime(availability.end_time)}`
                : timeRange}
            </span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Guests</span>
            <span className="text-foreground font-medium">{formData.guestCount}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Price per guest</span>
            <span className="text-foreground font-medium">{formatPrice(effectivePrice, session.currency)}</span>
          </div>
          <div className="border-t border-border pt-3 flex justify-between">
            <span className="text-foreground font-semibold">Total</span>
            <span className="text-foreground font-bold text-lg">{formatPrice(total, session.currency)}</span>
          </div>
        </div>

        <div className="bg-background/50 border border-border rounded-2xl p-4 mb-5 space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-muted-foreground">Name</span>
            <span className="text-foreground">{formData.customerName}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Email</span>
            <span className="text-foreground">{formData.customerEmail}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Phone</span>
            <span className="text-foreground">{formData.customerPhone}</span>
          </div>
          {formData.country && (
            <div className="flex justify-between">
              <span className="text-muted-foreground">Country</span>
              <span className="text-foreground">{formData.country}</span>
            </div>
          )}
        </div>

        <div className="bg-background/50 border border-border rounded-2xl p-3 mb-5">
          <p className="text-xs text-muted-foreground">
            <span className="font-semibold text-foreground">Cancellation policy:</span> Free cancellation up to 48 hours before the experience. No refunds for cancellations within 48 hours.
          </p>
        </div>

        {submitError && (
          <div className="bg-red-500/10 border border-red-500/20 rounded-2xl p-3 mb-4">
            <p className="text-sm text-red-400">{submitError}</p>
          </div>
        )}

        <button
          onClick={handleSubmit}
          disabled={submitting}
          className="w-full text-white font-semibold py-3.5 rounded-2xl mb-3 shadow-sm flex items-center justify-center gap-2 transition-all hover:scale-105 disabled:opacity-60 disabled:cursor-not-allowed disabled:hover:scale-100"
          style={{ background: 'linear-gradient(135deg, #7C3AED, #EC4899)' }}
        >
          {submitting ? (
            <>
              <span className="animate-spin">⟳</span> Reserving seats…
            </>
          ) : (
            'Confirm & Reserve Seats'
          )}
        </button>
        <p className="text-xs text-muted-foreground text-center">
          This creates a 10-minute temporary hold. No payment charged yet.
        </p>
      </div>
    );
  }

  // ─── CUSTOMER DETAILS STEP ───────────────────────────────────────────────────
  if (step === 'details') {
    const isValid =
      formData.customerName.trim().length >= 2 &&
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.customerEmail) &&
      formData.customerPhone.trim().length >= 5;

    return (
      <div className="bg-card border border-border rounded-3xl p-5 sm:p-6 shadow-xl">
        <button onClick={() => setStep('guests')} className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-5 transition-colors">
          ← Back
        </button>
        <h3 className="font-fraunces text-lg text-foreground font-medium mb-5">Your Details</h3>

        <div className="space-y-4 mb-6">
          <div>
            <label className="text-xs font-semibold uppercase tracking-widest text-muted-foreground block mb-2">
              Full Name *
            </label>
            <input
              type="text"
              value={formData.customerName}
              onChange={(e) => setFormData((p) => ({ ...p, customerName: e.target.value }))}
              placeholder="Your full name"
              className="w-full bg-background/50 border border-border rounded-2xl px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary/40 transition-colors"
            />
          </div>
          <div>
            <label className="text-xs font-semibold uppercase tracking-widest text-muted-foreground block mb-2">
              Email Address *
            </label>
            <input
              type="email"
              value={formData.customerEmail}
              onChange={(e) => setFormData((p) => ({ ...p, customerEmail: e.target.value }))}
              placeholder="your@email.com"
              className="w-full bg-background/50 border border-border rounded-2xl px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary/40 transition-colors"
            />
          </div>
          <div>
            <label className="text-xs font-semibold uppercase tracking-widest text-muted-foreground block mb-2">
              Phone Number *
            </label>
            <input
              type="tel"
              value={formData.customerPhone}
              onChange={(e) => setFormData((p) => ({ ...p, customerPhone: e.target.value }))}
              placeholder="+1 234 567 8900"
              className="w-full bg-background/50 border border-border rounded-2xl px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary/40 transition-colors"
            />
          </div>
          <div>
            <label className="text-xs font-semibold uppercase tracking-widest text-muted-foreground block mb-2">
              Country (optional)
            </label>
            <input
              type="text"
              value={formData.country}
              onChange={(e) => setFormData((p) => ({ ...p, country: e.target.value }))}
              placeholder="e.g. United States"
              className="w-full bg-background/50 border border-border rounded-2xl px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary/40 transition-colors"
            />
          </div>
          <div>
            <label className="text-xs font-semibold uppercase tracking-widest text-muted-foreground block mb-2">
              Special Requests (optional)
            </label>
            <textarea
              value={formData.notes}
              onChange={(e) => setFormData((p) => ({ ...p, notes: e.target.value }))}
              placeholder="Dietary requirements, accessibility needs, etc."
              rows={3}
              className="w-full bg-background/50 border border-border rounded-2xl px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary/40 transition-colors resize-none"
            />
          </div>
        </div>

        <button
          onClick={() => setStep('review')}
          disabled={!isValid}
          className="w-full text-white font-semibold py-3.5 rounded-2xl shadow-sm flex items-center justify-center gap-2 transition-all hover:scale-105 disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:scale-100"
          style={{ background: 'linear-gradient(135deg, #7C3AED, #EC4899)' }}
        >
          Review Booking →
        </button>
      </div>
    );
  }

  // ─── GUESTS STEP ─────────────────────────────────────────────────────────────
  if (step === 'guests') {
    const effectivePrice = availability?.effective_price ?? session.price;
    const total = effectivePrice * formData.guestCount;
    const remaining = availability?.remaining_guests ?? session.capacity;

    return (
      <div className="bg-card border border-border rounded-3xl p-5 sm:p-6 shadow-xl">
        <button onClick={() => setStep('date')} className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-5 transition-colors">
          ← Back
        </button>

        <div className="mb-5">
          <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-1">Selected Date</p>
          <p className="text-sm text-foreground font-medium">{formatDisplayDate(formData.date)}</p>
          {availability && (
            <p className="text-xs text-muted-foreground mt-1">
              {availability.availability_status === 'sold_out' ?'Sold Out'
                : `${remaining} seat${remaining !== 1 ? 's' : ''} available`}
            </p>
          )}
        </div>

        <div className="mb-5">
          <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-1">Session</p>
          <p className="text-sm text-foreground font-medium">
            {availability
              ? `${formatSessionTime(availability.start_time)} – ${formatSessionTime(availability.end_time)}`
              : timeRange}
          </p>
        </div>

        <div className="mb-6">
          <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-3">Number of Guests</p>
          <div className="flex items-center gap-4 border border-border rounded-2xl p-3 bg-card">
            <button
              onClick={() => handleGuestChange(-1)}
              disabled={formData.guestCount <= 1}
              className="w-8 h-8 rounded-full border border-border flex items-center justify-center text-foreground hover:border-primary/30 transition-colors font-medium disabled:opacity-40"
            >
              −
            </button>
            <span className="flex-1 text-center font-semibold text-foreground">
              {formData.guestCount} {formData.guestCount === 1 ? 'guest' : 'guests'}
            </span>
            <button
              onClick={() => handleGuestChange(1)}
              disabled={formData.guestCount >= maxGuests}
              className="w-8 h-8 rounded-full border border-border flex items-center justify-center text-foreground hover:border-primary/30 transition-colors font-medium disabled:opacity-40"
            >
              +
            </button>
          </div>
          <p className="text-xs text-muted-foreground mt-2 text-center">
            Maximum {maxGuests} guest{maxGuests !== 1 ? 's' : ''} for this session
          </p>
        </div>

        <div className="bg-background/50 border border-border rounded-2xl p-4 mb-5">
          <div className="flex justify-between text-sm mb-1">
            <span className="text-muted-foreground">{formatPrice(effectivePrice, session.currency)} × {formData.guestCount} guest{formData.guestCount !== 1 ? 's' : ''}</span>
            <span className="text-foreground font-semibold">{formatPrice(total, session.currency)}</span>
          </div>
        </div>

        <button
          onClick={() => setStep('details')}
          className="w-full text-white font-semibold py-3.5 rounded-2xl shadow-sm flex items-center justify-center gap-2 transition-all hover:scale-105"
          style={{ background: 'linear-gradient(135deg, #7C3AED, #EC4899)' }}
        >
          Continue →
        </button>
      </div>
    );
  }

  // ─── DATE SELECTION STEP (default) ───────────────────────────────────────────
  return (
    <div className="bg-card border border-border rounded-3xl p-5 sm:p-6 shadow-xl">
      {/* Price header */}
      <div className="flex items-baseline justify-between mb-5 sm:mb-6">
        <div>
          {priceLabel ? (
            <>
              <span className="font-fraunces text-2xl sm:text-3xl text-foreground font-medium">{priceLabel}</span>
              <span className="text-muted-foreground text-sm ml-1">/ guest</span>
            </>
          ) : (
            <span className="text-muted-foreground text-sm">Price unavailable</span>
          )}
        </div>
        <span className="text-xs text-lime font-semibold bg-lime/10 border border-lime/20 rounded-full px-3 py-1">
          Up to {session.capacity} guests
        </span>
      </div>

      {/* Session time */}
      {timeRange && (
        <div className="mb-4 sm:mb-5">
          <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-1">Session Time</p>
          <p className="text-sm text-foreground">{timeRange}</p>
        </div>
      )}

      {/* Date selection */}
      <div className="mb-5">
        <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-3">Select Date</p>

        {calendarLoading ? (
          <div className="rounded-2xl border border-border bg-background/50 p-4 text-center">
            <p className="text-sm text-muted-foreground animate-pulse">Loading available dates…</p>
          </div>
        ) : calendarError ? (
          <div className="rounded-2xl border border-border bg-background/50 p-4 text-center">
            <p className="text-sm text-muted-foreground">Availability is temporarily unavailable. Please try again.</p>
            <button
              onClick={() => {
                setCalendarError(false);
                setCalendarLoading(true);
                const today = getTodayString();
                const endDate = addDays(today, 60);
                fetch(`/api/availability?start_date=${today}&end_date=${endDate}`, { cache: 'no-store' })
                  .then((r) => r.json())
                  .then((data) => {
                    if (!Array.isArray(data)) { setCalendarError(true); return; }
                    const bookable = data
                      .filter((day: Record<string, unknown>) => {
                        if (day.morning !== undefined || day.evening !== undefined) {
                          const s = day[sessionType] as Record<string, unknown> | undefined;
                          return s && s.bookable === true;
                        }
                        const sessions = day.sessions as Array<Record<string, unknown>> | undefined;
                        return Array.isArray(sessions) && sessions.some((s) => s.session_slug === sessionType && s.bookable === true);
                      })
                      .map((day: Record<string, unknown>) => day.date as string);
                    setCalendarDates(bookable);
                  })
                  .catch(() => setCalendarError(true))
                  .finally(() => setCalendarLoading(false));
              }}
              className="mt-2 text-xs text-primary underline hover:no-underline"
            >
              Retry
            </button>
          </div>
        ) : calendarDates.length === 0 ? (
          <div className="rounded-2xl border border-border bg-background/50 p-4 text-center">
            <p className="text-sm text-muted-foreground">No upcoming dates available yet.</p>
            <p className="text-xs text-muted-foreground mt-1">Please check back soon or contact us via WhatsApp.</p>
          </div>
        ) : (
          <div className="grid grid-cols-3 gap-2 max-h-48 overflow-y-auto pr-1">
            {calendarDates.map((d) => {
              const [, month, day] = d.split('-');
              const monthNames = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
              const monthName = monthNames[parseInt(month, 10) - 1];
              const isSelected = formData.date === d;
              return (
                <button
                  key={d}
                  onClick={() => handleDateSelect(d)}
                  className={`rounded-xl p-2 text-center transition-all border ${
                    isSelected
                      ? 'border-primary/60 bg-primary/10 text-foreground'
                      : 'border-border hover:border-primary/30 text-foreground hover:bg-foreground/5'
                  }`}
                >
                  <p className="text-xs text-muted-foreground">{monthName}</p>
                  <p className="text-base font-semibold">{parseInt(day, 10)}</p>
                </button>
              );
            })}
          </div>
        )}

        {/* Availability indicator */}
        {availLoading && (
          <p className="text-xs text-muted-foreground mt-2 animate-pulse">Checking availability…</p>
        )}
        {availError && !availLoading && (
          <div className="mt-2 bg-red-500/10 border border-red-500/20 rounded-xl p-2">
            <p className="text-xs text-red-400">{availError}</p>
          </div>
        )}
        {availability && !availError && !availLoading && (
          <div className="mt-2 bg-lime/10 border border-lime/20 rounded-xl p-2 flex items-center justify-between">
            <p className="text-xs text-lime font-semibold">
              {availability.remaining_guests} seat{availability.remaining_guests !== 1 ? 's' : ''} available
            </p>
            <p className="text-xs text-muted-foreground">
              {availability.confirmed_guests + availability.active_hold_guests} / {availability.effective_capacity} booked
            </p>
          </div>
        )}
      </div>

      {/* Continue button */}
      <button
        onClick={() => setStep('guests')}
        disabled={!formData.date || availLoading || !!availError || !availability?.bookable}
        className="w-full text-white font-semibold py-3.5 sm:py-4 rounded-2xl mb-3 shadow-sm flex items-center justify-center gap-2 transition-all hover:scale-105 disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:scale-100"
        style={{ background: 'linear-gradient(135deg, #7C3AED, #EC4899)' }}
      >
        {!formData.date ? 'Select a Date' : availLoading ? 'Checking…' : 'Continue →'}
      </button>

      <div className="mt-4 space-y-2">
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <span className="text-lime font-semibold">✓</span>
          Free cancellation up to 48 hours before
        </div>
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <span className="text-lime font-semibold">✓</span>
          Up to {session.capacity} guests — never crowded
        </div>
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <span className="text-lime font-semibold">✓</span>
          Seats held for 10 minutes after selection
        </div>
      </div>
    </div>
  );
}
