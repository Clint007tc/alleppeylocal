import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

async function verifyAdmin(supabase: Awaited<ReturnType<typeof createClient>>) {
  const { data: { user }, error } = await supabase.auth.getUser();
  if (error || !user) return null;
  const meta = user.app_metadata as Record<string, string> | undefined;
  if (meta?.role !== 'admin') return null;
  return user;
}

// GET /api/admin/dashboard — today's stats
export async function GET() {
  const supabase = await createClient();
  const user = await verifyAdmin(supabase);
  if (!user) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });

  const { data, error } = await supabase.rpc('get_today_dashboard_stats');
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data);
}
