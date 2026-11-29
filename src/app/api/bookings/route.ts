import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

interface BookingRequest {
  date: string;
  session: string;
  guestCount: number;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  country?: string;
  notes?: string;
}

export async function POST(request: NextRequest) {
  let body: BookingRequest;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: 'invalid_json', message: 'Invalid request body' },
      { status: 400 }
    );
  }

  // Server-side input validation — never trust client values for price/capacity
  const { date, session, guestCount, customerName, customerEmail, customerPhone, country, notes } = body;

  if (!date || typeof date !== 'string') {
    return NextResponse.json({ error: 'invalid_input', message: 'Date is required' }, { status: 400 });
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return NextResponse.json({ error: 'invalid_date', message: 'Date must be in YYYY-MM-DD format' }, { status: 400 });
  }
  if (!session || typeof session !== 'string') {
    return NextResponse.json({ error: 'invalid_input', message: 'Session is required' }, { status: 400 });
  }
  if (!['morning', 'evening'].includes(session)) {
    return NextResponse.json({ error: 'invalid_session', message: 'Invalid session' }, { status: 400 });
  }
  if (!guestCount || typeof guestCount !== 'number' || guestCount < 1 || guestCount > 20 || !Number.isInteger(guestCount)) {
    return NextResponse.json({ error: 'invalid_guest_count', message: 'Guest count must be a whole number between 1 and 20' }, { status: 400 });
  }
  if (!customerName || typeof customerName !== 'string' || customerName.trim().length < 2) {
    return NextResponse.json({ error: 'invalid_input', message: 'Customer name is required (minimum 2 characters)' }, { status: 400 });
  }
  if (!customerEmail || typeof customerEmail !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customerEmail)) {
    return NextResponse.json({ error: 'invalid_input', message: 'A valid email address is required' }, { status: 400 });
  }
  if (!customerPhone || typeof customerPhone !== 'string' || customerPhone.trim().length < 5) {
    return NextResponse.json({ error: 'invalid_input', message: 'A valid phone number is required' }, { status: 400 });
  }

  try {
    const supabase = await createClient();

    // Call the atomic booking creation function
    // The database function handles: availability check, advisory lock, price snapshot, customer dedup
    const { data, error } = await supabase.rpc('create_booking_hold', {
      p_date: date,
      p_session_slug: session,
      p_guest_count: guestCount,
      p_customer_name: customerName.trim(),
      p_customer_email: customerEmail.toLowerCase().trim(),
      p_customer_phone: customerPhone.trim(),
      p_country: country?.trim() || null,
      p_notes: notes?.trim() || null,
    });

    if (error) {
      console.error('[bookings API] RPC error:', error.message);
      return NextResponse.json(
        { error: 'server_error', message: 'Failed to create booking. Please try again.' },
        { status: 500 }
      );
    }

    // Handle errors returned by the database function
    if (data && data.error) {
      const statusMap: Record<string, number> = {
        invalid_guest_count: 400,
        invalid_input: 400,
        past_date: 400,
        invalid_date: 400,
        session_not_found: 404,
        session_inactive: 404,
        no_operating_date: 404,
        date_closed: 404,
        session_date_closed: 404,
        sold_out: 409,
        insufficient_seats: 409,
        server_error: 500,
      };
      const status = statusMap[data.error] ?? 400;
      return NextResponse.json(data, { status });
    }

    // Success
    return NextResponse.json(data, { status: 201 });
  } catch (err) {
    console.error('[bookings API] unexpected error:', err);
    return NextResponse.json(
      { error: 'server_error', message: 'An unexpected error occurred. Please try again.' },
      { status: 500 }
    );
  }
}
