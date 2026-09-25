import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

export const dynamic = 'force-dynamic';

// Canonical availability migration SQL
const MIGRATION_SQL = `
CREATE OR REPLACE FUNCTION public.get_availability_range(
  p_start_date DATE,
  p_end_date   DATE
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
STABLE
SET search_path = public
AS $$
DECLARE
  v_result     JSONB := '[]'::JSONB;
  v_date_row   RECORD;
  v_session    RECORD;
  v_avail      JSONB;
  v_day_entry  JSONB;
BEGIN
  IF p_end_date < p_start_date THEN
    RETURN jsonb_build_object('error', 'invalid_range', 'message', 'End date must be after start date');
  END IF;
  IF p_end_date - p_start_date > 90 THEN
    RETURN jsonb_build_object('error', 'range_too_large', 'message', 'Date range cannot exceed 90 days');
  END IF;

  FOR v_date_row IN
    SELECT od.operating_date
    FROM public.operating_dates od
    WHERE od.operating_date >= GREATEST(p_start_date, CURRENT_DATE)
      AND od.operating_date <= p_end_date
      AND od.status = 'open'
    ORDER BY od.operating_date
  LOOP
    v_day_entry := jsonb_build_object(
      'date',     v_date_row.operating_date::TEXT,
      'sessions', '[]'::JSONB
    );

    FOR v_session IN
      SELECT * FROM public.sessions WHERE active = true ORDER BY start_time
    LOOP
      v_avail := public.get_availability(v_date_row.operating_date, v_session.slug);
      v_day_entry := jsonb_set(
        v_day_entry,
        '{sessions}',
        (v_day_entry->'sessions') || jsonb_build_array(v_avail)
      );
    END LOOP;

    v_result := v_result || jsonb_build_array(v_day_entry);
  END LOOP;

  RETURN v_result;
END;
$$;

GRANT EXECUTE ON FUNCTION public.get_availability_range(DATE, DATE) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.get_availability(DATE, TEXT) TO anon, authenticated;
`.trim();

export async function POST(request: NextRequest) {
  const authHeader = request.headers.get('x-migration-secret');
  const expectedSecret = process.env.MIGRATION_SECRET || 'hrt-migrate-canonical-2026';
  if (authHeader !== expectedSecret) {
    return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !serviceRoleKey) {
    return NextResponse.json({
      error: 'missing_service_role_key',
      message: 'SUPABASE_SERVICE_ROLE_KEY is not set. Add it to your .env file, then retry.',
      action_required: 'Add SUPABASE_SERVICE_ROLE_KEY=<your-service-role-key> to .env',
    }, { status: 500 });
  }

  // Extract project ref from Supabase URL: https://<ref>.supabase.co
  const projectRef = supabaseUrl.replace('https://', '').split('.')[0];

  // Use Supabase Management API to run SQL
  const mgmtResponse = await fetch(
    `https://api.supabase.com/v1/projects/${projectRef}/database/query`,
    {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${serviceRoleKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ query: MIGRATION_SQL }),
    }
  );

  if (!mgmtResponse.ok) {
    const errText = await mgmtResponse.text();
    // Management API failed — try direct pg via supabase-js rpc if a helper exists
    return NextResponse.json({
      error: 'management_api_failed',
      status_code: mgmtResponse.status,
      detail: errText,
      message: 'Management API call failed. This is expected if the service role key is not a management API token.',
      manual_instructions: [
        '1. Go to Supabase Dashboard → SQL Editor',
        '2. Open supabase/migrations/20260925040000_canonical_availability.sql',
        '3. Paste and run the SQL',
        '4. Call GET /api/admin/verify-migration to confirm',
      ],
    }, { status: 500 });
  }

  // Verify the function now returns canonical shape
  const supabase = createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false },
  });

  const { data: verifyData, error: verifyError } = await supabase.rpc('get_availability_range', {
    p_start_date: '2026-09-25',
    p_end_date: '2026-09-28',
  });

  if (verifyError) {
    return NextResponse.json({
      status: 'migration_applied',
      verify_error: verifyError.message,
      message: 'Migration applied but verification RPC call failed.',
    });
  }

  const isCanonical = Array.isArray(verifyData) &&
    (verifyData.length === 0 || Array.isArray(verifyData[0]?.sessions));
  const hasOldShape = Array.isArray(verifyData) &&
    verifyData.length > 0 &&
    (verifyData[0]?.morning !== undefined || verifyData[0]?.evening !== undefined);

  return NextResponse.json({
    status: 'success',
    migration: '20260925040000_canonical_availability.sql applied',
    canonical_shape_verified: isCanonical,
    old_shape_detected: hasOldShape,
    open_dates_count: Array.isArray(verifyData) ? verifyData.length : 0,
    dates: Array.isArray(verifyData)
      ? verifyData.map((d: { date: string; sessions?: unknown[] }) => ({
          date: d.date,
          sessions_count: Array.isArray(d.sessions) ? d.sessions.length : 0,
        }))
      : [],
    sample: Array.isArray(verifyData) && verifyData.length > 0 ? verifyData[0] : null,
  });
}
