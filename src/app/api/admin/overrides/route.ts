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

// GET /api/admin/overrides?date=YYYY-MM-DD
export async function GET(request: NextRequest) {
  const supabase = await createClient();
  const user = await verifyAdmin(supabase);
  if (!user) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });

  const { searchParams } = new URL(request.url);
  const date = searchParams.get('date');

  if (!date) return NextResponse.json({ error: 'date required' }, { status: 400 });

  const { data: opDate } = await supabase
    .from('operating_dates')
    .select('id')
    .eq('operating_date', date)
    .maybeSingle();

  if (!opDate) return NextResponse.json({ overrides: [] });

  const { data, error } = await supabase
    .from('session_date_overrides')
    .select('*, sessions(name, slug, start_time, end_time, price, capacity, currency)')
    .eq('operating_date_id', opDate.id);

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ overrides: data });
}

// POST /api/admin/overrides — create or update a date override
export async function POST(request: NextRequest) {
  const supabase = await createClient();
  const user = await verifyAdmin(supabase);
  if (!user) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });

  let body: {
    date: string;
    sessionId: string;
    priceOverride?: number | null;
    capacityOverride?: number | null;
    startTime?: string | null;
    endTime?: string | null;
    status?: string | null;
    notes?: string | null;
  };
  try { body = await request.json(); } catch {
    return NextResponse.json({ error: 'invalid_json' }, { status: 400 });
  }

  const { date, sessionId, priceOverride, capacityOverride, startTime, endTime, status, notes } = body;
  if (!date || !sessionId) return NextResponse.json({ error: 'date and sessionId required' }, { status: 400 });

  const { data, error } = await supabase.rpc('admin_upsert_date_override', {
    p_date: date,
    p_session_id: sessionId,
    p_price_override: priceOverride ?? null,
    p_capacity_override: capacityOverride ?? null,
    p_start_time: startTime ?? null,
    p_end_time: endTime ?? null,
    p_status: status ?? null,
    p_notes: notes ?? null,
  });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  if (data?.error) return NextResponse.json(data, { status: 400 });
  return NextResponse.json(data);
}
