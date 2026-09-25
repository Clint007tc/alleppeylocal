import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

async function verifyAdmin(supabase: Awaited<ReturnType<typeof createClient>>) {
  const { data: { user }, error } = await supabase.auth.getUser();
  if (error || !user) return null;
  const meta = user.app_metadata as Record<string, string> | undefined;
  if (meta?.role !== 'admin') return null;
  return user;
}

// GET /api/admin/bookings — list bookings with filters
export async function GET(request: NextRequest) {
  const supabase = await createClient();
  const user = await verifyAdmin(supabase);
  if (!user) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });

  const { searchParams } = new URL(request.url);
  const dateFilter = searchParams.get('date');
  const sessionFilter = searchParams.get('session');
  const statusFilter = searchParams.get('status');
  const paymentFilter = searchParams.get('payment');
  const sourceFilter = searchParams.get('source');
  const search = searchParams.get('search');
  const page = parseInt(searchParams.get('page') || '1');
  const pageSize = 20;

  let query = supabase
    .from('bookings')
    .select(`
      id, booking_reference, status, payment_status, guest_count,
      unit_price, total_amount, currency, source, hold_expires_at,
      customer_notes, internal_notes, created_at, updated_at,
      customers(full_name, email, phone, country),
      sessions(name, slug),
      operating_dates(operating_date)
    `, { count: 'exact' })
    .order('created_at', { ascending: false })
    .range((page - 1) * pageSize, page * pageSize - 1);

  if (statusFilter) query = query.eq('status', statusFilter);
  if (paymentFilter) query = query.eq('payment_status', paymentFilter);
  if (sourceFilter) query = query.eq('source', sourceFilter);

  const { data, error, count } = await query;
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  // Client-side filter for date/session/search (join-based filtering)
  let filtered = data || [];
  if (dateFilter) {
    filtered = filtered.filter((b: Record<string, unknown>) => {
      const od = b.operating_dates as Record<string, string> | null;
      return od?.operating_date === dateFilter;
    });
  }
  if (sessionFilter) {
    filtered = filtered.filter((b: Record<string, unknown>) => {
      const s = b.sessions as Record<string, string> | null;
      return s?.slug === sessionFilter;
    });
  }
  if (search) {
    const q = search.toLowerCase();
    filtered = filtered.filter((b: Record<string, unknown>) => {
      const ref = (b.booking_reference as string || '').toLowerCase();
      const c = b.customers as Record<string, string> | null;
      const name = (c?.full_name || '').toLowerCase();
      const email = (c?.email || '').toLowerCase();
      const phone = (c?.phone || '').toLowerCase();
      return ref.includes(q) || name.includes(q) || email.includes(q) || phone.includes(q);
    });
  }

  return NextResponse.json({ bookings: filtered, total: count, page, pageSize });
}

// POST /api/admin/bookings — admin create booking
export async function POST(request: NextRequest) {
  const supabase = await createClient();
  const user = await verifyAdmin(supabase);
  if (!user) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });

  let body: {
    date: string;
    session: string;
    guestCount: number;
    customerName: string;
    customerEmail: string;
    customerPhone: string;
    country?: string;
    notes?: string;
    confirm?: boolean;
  };
  try { body = await request.json(); } catch {
    return NextResponse.json({ error: 'invalid_json' }, { status: 400 });
  }

  const { date, session, guestCount, customerName, customerEmail, customerPhone, country, notes, confirm } = body;

  const { data, error } = await supabase.rpc('admin_create_booking', {
    p_date: date,
    p_session_slug: session,
    p_guest_count: guestCount,
    p_customer_name: customerName?.trim(),
    p_customer_email: customerEmail?.toLowerCase().trim(),
    p_customer_phone: customerPhone?.trim(),
    p_country: country?.trim() || null,
    p_notes: notes?.trim() || null,
    p_confirm: confirm ?? false,
  });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  if (data?.error) {
    const statusMap: Record<string, number> = {
      unauthorized: 401, sold_out: 409, insufficient_seats: 409,
      session_inactive: 404, no_operating_date: 404, date_closed: 404,
    };
    return NextResponse.json(data, { status: statusMap[data.error] ?? 400 });
  }
  return NextResponse.json(data, { status: 201 });
}
