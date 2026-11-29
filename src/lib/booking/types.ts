/**
 * Shared TypeScript types for the booking engine.
 */

export interface AvailabilityResult {
  session_name: string;
  session_slug: string;
  date: string;
  start_time: string;
  end_time: string;
  effective_capacity: number;
  confirmed_guests: number;
  active_hold_guests: number;
  remaining_guests: number;
  effective_price: number;
  currency: string;
  availability_status: 'available' | 'sold_out';
  bookable: boolean;
  error?: string;
  message?: string;
}

export interface BookingHoldResult {
  success: boolean;
  booking_id: string;
  booking_reference: string;
  session_name: string;
  session_slug: string;
  date: string;
  start_time: string;
  end_time: string;
  guest_count: number;
  unit_price: number;
  total_amount: number;
  currency: string;
  hold_expires_at: string;
  customer_name: string;
  customer_email: string;
  error?: string;
  message?: string;
  remaining?: number;
}

export interface BookingFormData {
  date: string;
  session: string;
  guestCount: number;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  country: string;
  notes: string;
}

export type BookingStep = 'date' | 'session' | 'guests' | 'details' | 'review' | 'confirmation';
