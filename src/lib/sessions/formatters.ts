/**
 * Client-safe utility functions for formatting session data.
 * These do NOT import from next/headers or any server-only module.
 */

/** Format a Postgres time string "HH:MM:SS" → "H:MM AM/PM" */
export function formatTime(timeStr: string): string {
  if (!timeStr) return '';
  const [hourStr, minuteStr] = timeStr.split(':');
  const hour = parseInt(hourStr, 10);
  const minute = minuteStr || '00';
  const ampm = hour >= 12 ? 'PM' : 'AM';
  const displayHour = hour % 12 === 0 ? 12 : hour % 12;
  return `${displayHour}:${minute} ${ampm}`;
}

/** Format a price number + currency code → "$30" */
export function formatPrice(price: number, currency: string): string {
  if (currency === 'USD') return `$${price}`;
  if (currency === 'INR') return `₹${price}`;
  return `${currency} ${price}`;
}
