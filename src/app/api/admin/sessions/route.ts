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

// GET /api/admin/sessions — list all sessions
export async function GET() {
  const supabase = await createClient();
  const user = await verifyAdmin(supabase);
  if (!user) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });

  const { data, error } = await supabase
    .from('sessions')
    .select('*')
    .order('start_time', { ascending: true });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ sessions: data });
}

// PATCH /api/admin/sessions — update session fields
export async function PATCH(request: NextRequest) {
  const supabase = await createClient();
  const user = await verifyAdmin(supabase);
  if (!user) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });

  let body: Record<string, unknown>;
  try { body = await request.json(); } catch {
    return NextResponse.json({ error: 'invalid_json' }, { status: 400 });
  }

  const { sessionId, field, ...rest } = body as {
    sessionId: string;
    field: string;
    name?: string;
    startTime?: string;
    endTime?: string;
    price?: number;
    currency?: string;
    active?: boolean;
    capacity?: number;
  };

  if (!sessionId) return NextResponse.json({ error: 'sessionId required' }, { status: 400 });

  // Capacity changes use the guarded function
  if (field === 'capacity') {
    const { data, error } = await supabase.rpc('admin_update_capacity', {
      p_session_id: sessionId,
      p_new_capacity: rest.capacity as number,
    });
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    if (data?.error) return NextResponse.json(data, { status: data.error === 'capacity_below_committed' ? 409 : 400 });
    return NextResponse.json(data);
  }

  // All other fields
  const { data, error } = await supabase.rpc('admin_update_session', {
    p_session_id: sessionId,
    p_name: rest.name ?? null,
    p_start_time: rest.startTime ?? null,
    p_end_time: rest.endTime ?? null,
    p_price: rest.price ?? null,
    p_currency: rest.currency ?? null,
    p_active: rest.active ?? null,
  });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  if (data?.error) return NextResponse.json(data, { status: 400 });
  return NextResponse.json(data);
}
