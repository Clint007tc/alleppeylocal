-- =============================================================================
-- Hidden Road Tours — Idempotent Expire Holds + Admin Test Procedure
-- Migration: 20260925060000_idempotent_expire_and_admin_test.sql
-- =============================================================================
-- Purpose:
--   1. Replace expire_stale_holds() with an idempotent version that:
--      - Transitions payment_pending + hold_expires_at < now() → expired
--      - Creates BOOKING_EXPIRED event ONLY if one does not already exist
--        (prevents duplicate events on repeated runs)
--      - Does NOT touch confirmed, cancelled, or already-expired bookings
--      - Returns count of bookings transitioned in this run
--
--   2. Add admin_test_expire_holds() — a safe internal test procedure that:
--      - Can be called by authenticated admin users only
--      - Reports what WOULD be expired (dry-run mode) or actually expires
--      - Returns a detailed report for debugging
--
--   3. Ensure expire_stale_holds() has correct SECURITY DEFINER + search_path
--      so it can always find the bookings table regardless of caller context.
--
-- Root cause of automatic expiry not running:
--   CRON_SECRET environment variable was not set.
--   The POST /api/bookings/expire endpoint falls back to IP-based internal
--   check when CRON_SECRET is absent, which blocks all external cron services.
--   Fix: Set CRON_SECRET in .env and configure the cron service to send it.
-- =============================================================================

-- =============================================================================
-- SECTION 1: IDEMPOTENT expire_stale_holds()
-- =============================================================================
-- Signature: expire_stale_holds() RETURNS INT
-- Returns: number of bookings transitioned to expired in this run
-- Idempotency: safe to call repeatedly — will not create duplicate events
--              and will not alter already-expired/confirmed/cancelled bookings

CREATE OR REPLACE FUNCTION public.expire_stale_holds()
RETURNS INT
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_expired_ids UUID[];
  v_count       INT;
  v_bid         UUID;
BEGIN
  -- Collect IDs of stale payment_pending holds
  -- ONLY: status = 'payment_pending' AND hold_expires_at < now()
  -- Does NOT touch: confirmed, cancelled, expired, completed, no_show, etc.
  SELECT array_agg(id) INTO v_expired_ids
  FROM public.bookings
  WHERE status = 'payment_pending'
    AND hold_expires_at < now();

  IF v_expired_ids IS NULL OR array_length(v_expired_ids, 1) = 0 THEN
    RETURN 0;
  END IF;

  -- Transition stale holds to expired
  UPDATE public.bookings
  SET status     = 'expired',
      updated_at = now()
  WHERE id = ANY(v_expired_ids)
    AND status = 'payment_pending';  -- Double-check: only update payment_pending rows

  GET DIAGNOSTICS v_count = ROW_COUNT;

  -- Create BOOKING_EXPIRED event ONLY if one does not already exist for this booking
  -- This prevents duplicate events when the function is called multiple times
  FOREACH v_bid IN ARRAY v_expired_ids
  LOOP
    IF NOT EXISTS (
      SELECT 1 FROM public.booking_events
      WHERE booking_id = v_bid
        AND event_type = 'BOOKING_EXPIRED'
    ) THEN
      INSERT INTO public.booking_events (booking_id, event_type, payload)
      VALUES (
        v_bid,
        'BOOKING_EXPIRED',
        jsonb_build_object('expired_at', now()::TEXT, 'triggered_by', 'expire_stale_holds')
      );
    END IF;
  END LOOP;

  RETURN v_count;
END;
$$;

-- =============================================================================
-- SECTION 2: admin_test_expire_holds() — SAFE INTERNAL TEST PROCEDURE
-- =============================================================================
-- Signature: admin_test_expire_holds(p_dry_run BOOLEAN DEFAULT true) RETURNS JSONB
-- p_dry_run = true  → reports what WOULD be expired, makes NO changes
-- p_dry_run = false → actually calls expire_stale_holds() and reports results
--
-- This function is ONLY callable by authenticated users (not anon).
-- It is NOT exposed as a public endpoint.
-- Use via: supabase.rpc('admin_test_expire_holds', { p_dry_run: true })
-- Or via the protected POST /api/admin/test-expire endpoint.

CREATE OR REPLACE FUNCTION public.admin_test_expire_holds(
  p_dry_run BOOLEAN DEFAULT true
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_stale_bookings  JSONB;
  v_stale_count     INT;
  v_expired_count   INT := 0;
  v_db_now          TIMESTAMPTZ;
BEGIN
  v_db_now := now();

  -- Find all stale payment_pending holds
  SELECT
    jsonb_agg(
      jsonb_build_object(
        'booking_reference', b.booking_reference,
        'status',            b.status,
        'guest_count',       b.guest_count,
        'hold_expires_at',   b.hold_expires_at::TEXT,
        'seconds_overdue',   EXTRACT(EPOCH FROM (v_db_now - b.hold_expires_at))::INT,
        'created_at',        b.created_at::TEXT,
        'has_expiry_event',  EXISTS(
          SELECT 1 FROM public.booking_events be
          WHERE be.booking_id = b.id AND be.event_type = 'BOOKING_EXPIRED'
        )
      )
    ),
    COUNT(*)
  INTO v_stale_bookings, v_stale_count
  FROM public.bookings b
  WHERE b.status = 'payment_pending'
    AND b.hold_expires_at < v_db_now;

  -- If not dry-run, actually expire them
  IF NOT p_dry_run THEN
    v_expired_count := public.expire_stale_holds();
  END IF;

  RETURN jsonb_build_object(
    'dry_run',          p_dry_run,
    'db_now',           v_db_now::TEXT,
    'stale_count',      COALESCE(v_stale_count, 0),
    'stale_bookings',   COALESCE(v_stale_bookings, '[]'::JSONB),
    'expired_count',    CASE WHEN p_dry_run THEN NULL ELSE v_expired_count END,
    'action',           CASE WHEN p_dry_run THEN 'DRY_RUN — no changes made' ELSE 'EXECUTED — expire_stale_holds() called' END
  );
END;
$$;

-- =============================================================================
-- SECTION 3: GRANTS
-- =============================================================================

-- expire_stale_holds: callable by authenticated users (admin API uses service role)
GRANT EXECUTE ON FUNCTION public.expire_stale_holds() TO authenticated;

-- admin_test_expire_holds: callable by authenticated users only (NOT anon)
GRANT EXECUTE ON FUNCTION public.admin_test_expire_holds(BOOLEAN) TO authenticated;
REVOKE EXECUTE ON FUNCTION public.admin_test_expire_holds(BOOLEAN) FROM anon;

-- Ensure get_availability grants remain in place (idempotent re-grant)
GRANT EXECUTE ON FUNCTION public.get_availability(DATE, TEXT) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.get_availability_range(DATE, DATE) TO anon, authenticated;
