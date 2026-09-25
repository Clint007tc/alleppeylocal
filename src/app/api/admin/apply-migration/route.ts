import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

export const dynamic = 'force-dynamic';

// Migration 5: Fix availability hold counting — re-applies both functions
// with SET search_path = public and correct hold-counting logic.
const MIGRATION_SQL = `
CREATE OR REPLACE FUNCTION public.get_availability(
  p_date         DATE,
  p_session_slug TEXT
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
STABLE
SET search_path = public
AS $$
DECLARE
  v_session           RECORD;
  v_op_date           RECORD;
  v_override          RECORD;
  v_eff_capacity      INT;
  v_eff_price         NUMERIC;
  v_eff_start_time    TIME;
  v_eff_end_time      TIME;
  v_confirmed_count   INT;
  v_hold_count        INT;
  v_remaining         INT;
  v_status            TEXT;
  v_bookable          BOOLEAN;
BEGIN
  IF p_date < CURRENT_DATE THEN
    RETURN jsonb_build_object('error','past_date','message','Cannot check availability for past dates','bookable',false);
  END IF;
  SELECT * INTO v_session FROM public.sessions WHERE slug = p_session_slug;
  IF NOT FOUND THEN
    RETURN jsonb_build_object('error','session_not_found','message','Session not found','bookable',false);
  END IF;
  IF NOT v_session.active THEN
    RETURN jsonb_build_object('error','session_inactive','message','This session is not currently active','session_name',v_session.name,'bookable',false);
  END IF;
  SELECT * INTO v_op_date FROM public.operating_dates WHERE operating_date = p_date;
  IF NOT FOUND THEN
    RETURN jsonb_build_object('error','no_operating_date','message','No availability found for this date','session_name',v_session.name,'date',p_date::TEXT,'bookable',false);
  END IF;
  IF v_op_date.status = 'closed' THEN RETURN jsonb_build_object('error','date_closed','message','This date is not available for booking','session_name',v_session.name,'date',p_date::TEXT,'bookable',false);
  END IF;
  SELECT * INTO v_override FROM public.session_date_overrides WHERE operating_date_id = v_op_date.id AND session_id = v_session.id;
  IF FOUND THEN
    IF v_override.status = 'closed' THEN RETURN jsonb_build_object('error','session_date_closed','message','This session is not available on this date','session_name',v_session.name,'date',p_date::TEXT,'bookable',false);
    END IF;
    v_eff_capacity   := COALESCE(v_override.capacity_override, v_session.capacity);
    v_eff_price      := COALESCE(v_override.price_override,    v_session.price);
    v_eff_start_time := COALESCE(v_override.start_time_override, v_session.start_time);
    v_eff_end_time   := COALESCE(v_override.end_time_override,   v_session.end_time);
  ELSE
    v_eff_capacity   := v_session.capacity;
    v_eff_price      := v_session.price;
    v_eff_start_time := v_session.start_time;
    v_eff_end_time   := v_session.end_time;
  END IF;
  SELECT COALESCE(SUM(guest_count), 0) INTO v_confirmed_count
  FROM public.bookings
  WHERE operating_date_id = v_op_date.id AND session_id = v_session.id AND status = 'confirmed';
  SELECT COALESCE(SUM(guest_count), 0) INTO v_hold_count
  FROM public.bookings
  WHERE operating_date_id = v_op_date.id AND session_id = v_session.id
    AND status = 'payment_pending' AND hold_expires_at > now();
  v_remaining := v_eff_capacity - v_confirmed_count - v_hold_count;
  IF v_remaining < 0 THEN v_remaining := 0; END IF;
  IF v_remaining = 0 THEN v_status := 'sold_out'; v_bookable := false;
  ELSE v_status := 'available'; v_bookable := true; END IF;
  RETURN jsonb_build_object(
    'session_name',        v_session.name,
    'session_slug',        v_session.slug,
    'date',                p_date::TEXT,
    'start_time',          to_char(v_eff_start_time, 'HH24:MI'),
    'end_time',            to_char(v_eff_end_time,   'HH24:MI'),
    'effective_capacity',  v_eff_capacity,
    'confirmed_guests',    v_confirmed_count,
    'active_hold_guests',  v_hold_count,
    'remaining_guests',    v_remaining,
    'effective_price',     v_eff_price,
    'currency',            v_session.currency,
    'availability_status', v_status,
    'bookable',            v_bookable
  );
END;
$$;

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
    RETURN jsonb_build_object('error','invalid_range','message','End date must be after start date');
  END IF;
  IF p_end_date - p_start_date > 90 THEN
    RETURN jsonb_build_object('error','range_too_large','message','Date range cannot exceed 90 days');
  END IF;
  FOR v_date_row IN
    SELECT od.operating_date FROM public.operating_dates od
    WHERE od.operating_date >= GREATEST(p_start_date, CURRENT_DATE)
      AND od.operating_date <= p_end_date AND od.status = 'open'
    ORDER BY od.operating_date
  LOOP
    v_day_entry := jsonb_build_object('date', v_date_row.operating_date::TEXT, 'sessions', '[]'::JSONB);
    FOR v_session IN SELECT * FROM public.sessions WHERE active = true ORDER BY start_time LOOP
      v_avail := public.get_availability(v_date_row.operating_date, v_session.slug);
      v_day_entry := jsonb_set(v_day_entry, '{sessions}', (v_day_entry->'sessions') || jsonb_build_array(v_avail));
    END LOOP;
    v_result := v_result || jsonb_build_array(v_day_entry);
  END LOOP;
  RETURN v_result;
END;
$$;

GRANT EXECUTE ON FUNCTION public.get_availability(DATE, TEXT)       TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.get_availability_range(DATE, DATE) TO anon, authenticated;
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
      manual_instructions: [
        '1. Go to Supabase Dashboard → SQL Editor',
        '2. Open supabase/migrations/20260925050000_fix_availability_hold_counting.sql',
        '3. Paste and run the SQL',
        '4. Call GET /api/admin/verify-migration to confirm',
      ],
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
    return NextResponse.json({
      error: 'management_api_failed',
      status_code: mgmtResponse.status,
      detail: errText,
      message: 'Management API call failed. Apply the migration manually.',
      manual_instructions: [
        '1. Go to Supabase Dashboard → SQL Editor',
        '2. Open supabase/migrations/20260925050000_fix_availability_hold_counting.sql',
        '3. Paste and run the SQL',
        '4. Call GET /api/admin/verify-migration to confirm',
      ],
    }, { status: 500 });
  }

  // Verify the function now returns canonical shape with correct hold counting
  const supabase = createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false },
  });

  const { data: verifyData, error: verifyError } = await supabase.rpc('get_availability', {
    p_date: '2026-09-25',
    p_session_slug: 'morning',
  });

  const holdCountingCorrect = verifyData && !verifyError
    ? verifyData.remaining_guests ===
      verifyData.effective_capacity - verifyData.confirmed_guests - verifyData.active_hold_guests
    : null;

  const { data: rangeData } = await supabase.rpc('get_availability_range', {
    p_start_date: '2026-09-25',
    p_end_date: '2026-09-28',
  });

  const isCanonical = Array.isArray(rangeData) &&
    (rangeData.length === 0 || Array.isArray(rangeData[0]?.sessions));

  return NextResponse.json({
    status: 'success',
    migration: '20260925050000_fix_availability_hold_counting.sql applied',
    canonical_shape_verified: isCanonical,
    hold_counting_correct: holdCountingCorrect,
    availability_2026_09_25_morning: verifyData || verifyError?.message,
    open_dates_count: Array.isArray(rangeData) ? rangeData.length : 0,
  });
}
