import type { AvailabilityResult } from './types';
import { formatTime, formatPrice } from '@/lib/sessions/formatters';

/**
 * Fetch availability for a specific date and session from the server-side API.
 * Always fetches fresh — never uses cached/stale values.
 */
export async function fetchAvailability(
  date: string,
  sessionSlug: string
): Promise<AvailabilityResult | null> {
  try {
    const res = await fetch(
      `/api/availability?date=${encodeURIComponent(date)}&session=${encodeURIComponent(sessionSlug)}`,
      { cache: 'no-store' }
    );
    const data = await res.json();
    return data as AvailabilityResult;
  } catch (err) {
    console.error('[bookingService] fetchAvailability error:', err);
    return null;
  }
}

/**
 * Fetch availability for a date range.
 * Returns canonical shape: Array<{ date: string; sessions: AvailabilityResult[] }>
 * Only open operating dates are included.
 */
export async function fetchAvailabilityRange(
  startDate: string,
  endDate: string
): Promise<Array<{ date: string; sessions: AvailabilityResult[] }> | null> {
  try {
    const res = await fetch(
      `/api/availability?start_date=${encodeURIComponent(startDate)}&end_date=${encodeURIComponent(endDate)}`,
      { cache: 'no-store' }
    );
    const data = await res.json();
    if (!Array.isArray(data)) return null;
    return data;
  } catch (err) {
    console.error('[bookingService] fetchAvailabilityRange error:', err);
    return null;
  }
}

/** Format "HH:MM" → "H:MM AM/PM" */
export function formatSessionTime(time: string): string {
  return formatTime(time);
}

/** Format price with currency */
export function formatSessionPrice(price: number, currency: string): string {
  return formatPrice(price, currency);
}

/** Get a human-readable availability label */
export function getAvailabilityLabel(avail: AvailabilityResult): string {
  if (!avail.bookable) {
    if (avail.availability_status === 'sold_out') return 'Sold Out';
    return 'Unavailable';
  }
  if (avail.remaining_guests <= 2) return `Only ${avail.remaining_guests} left`;
  return `${avail.remaining_guests} of ${avail.effective_capacity} available`;
}

/** Format ISO date string to display format */
export function formatDisplayDate(dateStr: string): string {
  if (!dateStr) return '';
  const [year, month, day] = dateStr.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  return date.toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

/** Get today's date as YYYY-MM-DD */
export function getTodayString(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/** Add N days to a date string */
export function addDays(dateStr: string, days: number): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  const date = new Date(y, m - 1, d + days);
  const yr = date.getFullYear();
  const mo = String(date.getMonth() + 1).padStart(2, '0');
  const dy = String(date.getDate()).padStart(2, '0');
  return `${yr}-${mo}-${dy}`;
}
