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

// PATCH /api/admin/bookings/[id] — update booking status or notes
export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const supabase = await createClient();
  const user = await verifyAdmin(supabase);
  if (!user) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });

  const { id } = await params;
  let body: { action: string; status?: string; notes?: string; reason?: string };
  try { body = await request.json(); } catch {
    return NextResponse.json({ error: 'invalid_json' }, { status: 400 });
  }

  const { action, status, notes, reason } = body;

  if (action === 'cancel') {
    const { data, error } = await supabase.rpc('admin_cancel_booking', {
      p_booking_id: id,
      p_reason: reason ?? null,
    });
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    if (data?.error) return NextResponse.json(data, { status: 400 });
    return NextResponse.json(data);
  }

  if (action === 'update_status' && status) {
    const { data, error } = await supabase.rpc('admin_update_booking_status', {
      p_booking_id: id,
      p_status: status,
      p_notes: notes ?? null,
    });
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    if (data?.error) return NextResponse.json(data, { status: 400 });
    return NextResponse.json(data);
  }

  if (action === 'add_notes' && notes) {
    const { error } = await supabase
      .from('bookings')
      .update({ internal_notes: notes, updated_at: new Date().toISOString() })
      .eq('id', id);
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ success: true });
  }

  return NextResponse.json({ error: 'invalid_action' }, { status: 400 });
}

// GET /api/admin/bookings/[id] — get single booking detail
export async function GET(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const supabase = await createClient();
  const user = await verifyAdmin(supabase);
  if (!user) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });

  const { id } = await params;

  const { data, error } = await supabase
    .from('bookings')
    .select(`
      *,
      customers(*),
      sessions(name, slug, start_time, end_time),
      operating_dates(operating_date),
      booking_guests(*),
      booking_events(event_type, payload, created_at),
      payments(provider, provider_order_id, provider_payment_id, amount, currency, status, captured_at)
    `)
    .eq('id', id)
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ booking: data });
}
