import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

async function verifyAdmin() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { ok: false, supabase };
  const meta = user.app_metadata as Record<string, string> | undefined;
  return { ok: meta?.role === 'admin', supabase, userId: user.id, userEmail: user.email };
}

export async function GET(request: NextRequest) {
  const { ok, supabase } = await verifyAdmin();
  if (!ok) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { searchParams } = new URL(request.url);
  const status = searchParams.get('status');
  const orderId = searchParams.get('orderId');

  if (orderId) {
    const { data: items, error: itemsError } = await supabase
      .from('shop_order_items')
      .select('id, product_name, product_price, quantity, subtotal, line_total, shop_id, variant_snapshot')
      .eq('order_id', orderId)
      .order('created_at', { ascending: true });

    const { data: events, error: eventsError } = await supabase
      .from('shop_order_events')
      .select('id, event_type, from_status, to_status, notes, created_by, created_at')
      .eq('order_id', orderId)
      .order('created_at', { ascending: true });

    if (itemsError) return NextResponse.json({ error: itemsError.message }, { status: 500 });
    return NextResponse.json({ items: items ?? [], events: events ?? [] });
  }

  let query = supabase
    .from('shop_orders')
    .select('id, order_reference, customer_name, customer_email, customer_phone, delivery_address, delivery_city, delivery_state, delivery_pincode, delivery_notes, status, pod_status, total_amount, currency, payment_method, payment_status, admin_notes, created_at')
    .order('created_at', { ascending: false });

  if (status && status !== 'all') {
    query = query.eq('pod_status', status);
  }

  const { data: orders, error } = await query;
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ orders: orders ?? [] });
}

export async function PATCH(request: NextRequest) {
  const { ok, supabase, userEmail } = await verifyAdmin();
  if (!ok) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const body = await request.json();
  const { id, pod_status, admin_notes } = body;

  if (!id) return NextResponse.json({ error: 'Missing id' }, { status: 400 });

  // Get current order to record from_status
  const { data: currentOrder } = await supabase
    .from('shop_orders')
    .select('pod_status')
    .eq('id', id)
    .single();

  const updates: Record<string, unknown> = {};
  if (pod_status) updates.pod_status = pod_status;
  if (admin_notes !== undefined) updates.admin_notes = admin_notes;

  const { error } = await supabase.from('shop_orders').update(updates).eq('id', id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  // Record status change event
  if (pod_status && currentOrder) {
    await supabase.from('shop_order_events').insert({
      order_id: id,
      event_type: 'status_changed',
      from_status: currentOrder.pod_status,
      to_status: pod_status,
      notes: `Status updated by admin`,
      created_by: userEmail ?? 'admin',
    });
  }

  return NextResponse.json({ success: true });
}
