import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

/**
 * GET /api/admin/verify-migration
 * Verifies the current shape of get_availability_range() in production.
 * Returns shape analysis, open dates, and session data.
 */
export async function GET() {
  const supabase = await createClient();

  // 1. Query operating_dates directly
  const { data: opDates, error: opError } = await supabase
    .from('operating_dates')
    .select('operating_date, status')
    .gte('operating_date', '2026-09-01')
    .order('operating_date');

  // 2. Query sessions
  const { data: sessions, error: sessError } = await supabase
    .from('sessions')
    .select('slug, name, capacity, price, start_time, end_time, active')
    .order('start_time');

  // 3. Call get_availability_range for the known open dates
  const { data: rangeData, error: rangeError } = await supabase.rpc('get_availability_range', {
    p_start_date: '2026-09-25',
    p_end_date: '2026-09-28',
  });

  // 4. Analyze response shape
  let shapeAnalysis = 'unknown';
  let isCanonical = false;
  let hasOldShape = false;

  if (Array.isArray(rangeData)) {
    if (rangeData.length === 0) {
      shapeAnalysis = 'empty_array — no open dates returned (or function returns empty)';
    } else {
      const first = rangeData[0];
      if (Array.isArray(first?.sessions)) {
        shapeAnalysis = 'CANONICAL — sessions[] array shape ✅';
        isCanonical = true;
      } else if (first?.morning !== undefined || first?.evening !== undefined) {
        shapeAnalysis = 'OLD SHAPE — morning/evening fixed keys ❌ (migration NOT yet applied)';
        hasOldShape = true;
      } else {
        shapeAnalysis = `UNKNOWN shape — keys: ${Object.keys(first || {}).join(', ')}`;
      }
    }
  } else if (rangeData && typeof rangeData === 'object' && (rangeData as { error?: string }).error) {
    shapeAnalysis = `RPC returned error object: ${JSON.stringify(rangeData)}`;
  }

  // 5. Test single availability call
  const { data: singleData, error: singleError } = await supabase.rpc('get_availability', {
    p_date: '2026-09-25',
    p_session_slug: 'morning',
  });

  return NextResponse.json({
    verification_timestamp: new Date().toISOString(),
    
    operating_dates: {
      error: opError?.message || null,
      data: opDates || [],
      open_count: opDates?.filter(d => d.status === 'open').length ?? 0,
    },
    
    sessions: {
      error: sessError?.message || null,
      data: sessions || [],
    },
    
    get_availability_range: {
      error: rangeError?.message || null,
      shape_analysis: shapeAnalysis,
      is_canonical: isCanonical,
      has_old_shape: hasOldShape,
      open_dates_returned: Array.isArray(rangeData) ? rangeData.length : 0,
      raw_response: rangeData,
    },
    
    get_availability_single: {
      error: singleError?.message || null,
      date: '2026-09-25',
      session: 'morning',
      result: singleData,
    },
    
    migration_status: isCanonical
      ? 'APPLIED ✅ — canonical sessions[] shape confirmed'
      : hasOldShape
        ? 'NOT APPLIED ❌ — old morning/evening shape still active' :'UNKNOWN — check raw_response above',
  }, {
    headers: { 'Cache-Control': 'no-store' },
  });
}
