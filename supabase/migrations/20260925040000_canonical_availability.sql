-- =============================================================================
-- Hidden Road Tours — Canonical Availability API
-- Migration: 20260925040000_canonical_availability.sql
-- =============================================================================
-- Purpose:
--   Migration 20260925020000_booking_engine.sql created get_availability_range()
--   returning { date, sessions: [...] } (sessions array, open dates only).
--
--   Migration 20260925030000_admin_control_center.sql used CREATE OR REPLACE
--   and silently overwrote it with { date, morning: {...}, evening: {...} }
--   (fixed keys, all calendar days).
--
--   This migration re-establishes ONE canonical response shape:
--
--   [
--     {
--       "date": "2026-09-25",
--       "sessions": [
--         {
--           "session_slug": "morning",
--           "session_name": "Morning",
--           "start_time": "05:30",
--           "end_time": "10:30",
--           "effective_capacity": 10,
--           "confirmed_guests": 0,
--           "active_hold_guests": 0,
--           "remaining_guests": 10,
--           "effective_price": 30,
--           "currency": "USD",
--           "bookable": true,
--           "availability_status": "available"
--         }
--       ]
--     }
--   ]
--
--   Only open operating dates are returned.
--   Only active sessions are included.
--   Business rules are identical to get_availability() in migration 2.
-- =============================================================================

-- =============================================================================
-- RESTORE CANONICAL get_availability_range()
-- =============================================================================

CREATE OR REPLACE FUNCTION public.get_availability_range(
  p_start_date DATE,
  p_end_date   DATE
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
STABLE
AS $$
DECLARE
  v_result     JSONB := '[]'::JSONB;
  v_date_row   RECORD;
  v_session    RECORD;
  v_avail      JSONB;
  v_day_entry  JSONB;
BEGIN
  -- Validate range
  IF p_end_date < p_start_date THEN
    RETURN jsonb_build_object('error', 'invalid_range', 'message', 'End date must be after start date');
  END IF;
  IF p_end_date - p_start_date > 90 THEN
    RETURN jsonb_build_object('error', 'range_too_large', 'message', 'Date range cannot exceed 90 days');
  END IF;

  -- Iterate only open operating dates within range (from today onwards)
  FOR v_date_row IN
    SELECT od.operating_date
    FROM public.operating_dates od
    WHERE od.operating_date >= GREATEST(p_start_date, CURRENT_DATE)
      AND od.operating_date <= p_end_date
      AND od.status = 'open'
    ORDER BY od.operating_date
  LOOP
    -- Start day entry with empty sessions array
    v_day_entry := jsonb_build_object(
      'date',     v_date_row.operating_date::TEXT,
      'sessions', '[]'::JSONB
    );

    -- Append availability for each active session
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

-- Re-grant execute permissions (idempotent)
GRANT EXECUTE ON FUNCTION public.get_availability_range(DATE, DATE) TO anon, authenticated;

-- =============================================================================
-- ALSO ENSURE get_availability() GRANTS ARE IN PLACE
-- =============================================================================
GRANT EXECUTE ON FUNCTION public.get_availability(DATE, TEXT) TO anon, authenticated;
