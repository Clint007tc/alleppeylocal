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

// GET /api/admin/operating-dates?start=YYYY-MM-DD&end=YYYY-MM-DD
export async function GET(request: NextRequest) {
  const supabase = await createClient();
  const user = await verifyAdmin(supabase);
  if (!user) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });

  const { searchParams } = new URL(request.url);
  const start = searchParams.get('start');
  const end = searchParams.get('end');

  let query = supabase
    .from('operating_dates')
    .select('*')
    .order('operating_date', { ascending: true });

  if (start) query = query.gte('operating_date', start);
  if (end) query = query.lte('operating_date', end);

  const { data, error } = await query;
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ dates: data });
}

// POST /api/admin/operating-dates — open or close a date
export async function POST(request: NextRequest) {
  const supabase = await createClient();
  const user = await verifyAdmin(supabase);
  if (!user) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });

  let body: { date: string; status: string; notes?: string };
  try { body = await request.json(); } catch {
    return NextResponse.json({ error: 'invalid_json' }, { status: 400 });
  }

  const { date, status, notes } = body;
  if (!date || !status) return NextResponse.json({ error: 'date and status required' }, { status: 400 });

  const { data, error } = await supabase.rpc('admin_upsert_operating_date', {
    p_date: date,
    p_status: status,
    p_notes: notes ?? null,
  });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  if (data?.error) return NextResponse.json(data, { status: 400 });
  return NextResponse.json(data);
}
