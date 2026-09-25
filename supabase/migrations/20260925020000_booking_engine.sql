-- =============================================================================
-- Hidden Road Tours — Booking Engine Functions & Policies
-- Migration: 20260925020000_booking_engine.sql
-- =============================================================================
-- Functions created:
--   1. generate_booking_reference()       — HRT-YYYY-XXXXXX unique reference
--   2. get_availability()                 — server-side availability calculation
--   3. create_booking_hold()              — atomic booking creation with advisory lock
--   4. expire_stale_holds()               — expire payment_pending holds past deadline
--   5. lookup_booking()                   — secure booking lookup by ref + email
-- =============================================================================

-- =============================================================================
-- SECTION 1: BOOKING REFERENCE GENERATOR
-- =============================================================================

CREATE OR REPLACE FUNCTION public.generate_booking_reference()
RETURNS TEXT
LANGUAGE plpgsql
AS $$
DECLARE
  v_year    TEXT;
  v_suffix  TEXT;
  v_ref     TEXT;
  v_exists  BOOLEAN;
  v_attempts INT := 0;
BEGIN
  v_year := to_char(now(), 'YYYY');
  LOOP
    v_attempts := v_attempts + 1;
    IF v_attempts > 20 THEN
      RAISE EXCEPTION 'Could not generate unique booking reference after 20 attempts';
    END IF;
    -- 6 uppercase alphanumeric characters (A-Z, 0-9), excluding O and I to avoid confusion
    v_suffix := upper(
      substring(
        translate(
          encode(gen_random_bytes(6), 'base64'),
          'abcdefghijklmnopqrstuvwxyz+/=01OIoi',
          'ABCDEFGHJKLMNPQRSTUVWXYZ2345678923'
        ),
        1, 6
      )
    );
    v_ref := 'HRT-' || v_year || '-' || v_suffix;
    SELECT EXISTS(SELECT 1 FROM public.bookings WHERE booking_reference = v_ref) INTO v_exists;
    EXIT WHEN NOT v_exists;
  END LOOP;
  RETURN v_ref;
END;
$$;

-- =============================================================================
-- SECTION 2: AVAILABILITY CALCULATION FUNCTION
-- =============================================================================

CREATE OR REPLACE FUNCTION public.get_availability(
  p_date        DATE,
  p_session_slug TEXT
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
STABLE
AS $$
DECLARE
  v_session           RECORD;
  v_op_date           RECORD;
  v_override          RECORD;
  v_eff_capacity      INT;
  v_eff_price         NUMERIC;
  v_eff_start_time    TIME;
  v_eff_end_time      TIME;
  v_eff_active        BOOLEAN;
  v_confirmed_count   INT;
  v_hold_count        INT;
  v_remaining         INT;
  v_status            TEXT;
  v_bookable          BOOLEAN;
BEGIN
  -- 1. Reject past dates
  IF p_date < CURRENT_DATE THEN
    RETURN jsonb_build_object(
      'error', 'past_date',
      'message', 'Cannot check availability for past dates',
      'bookable', false
    );
  END IF;

  -- 2. Fetch session
  SELECT * INTO v_session
  FROM public.sessions
  WHERE slug = p_session_slug;

  IF NOT FOUND THEN
    RETURN jsonb_build_object(
      'error', 'session_not_found',
      'message', 'Session not found',
      'bookable', false
    );
  END IF;

  IF NOT v_session.active THEN
    RETURN jsonb_build_object(
      'error', 'session_inactive',
      'message', 'This session is not currently active',
      'session_name', v_session.name,
      'bookable', false
    );
  END IF;

  -- 3. Fetch operating date (must exist and be open)
  SELECT * INTO v_op_date
  FROM public.operating_dates
  WHERE operating_date = p_date;

  IF NOT FOUND THEN
    RETURN jsonb_build_object(
      'error', 'no_operating_date',
      'message', 'No availability found for this date',
      'session_name', v_session.name,
      'date', p_date::TEXT,
      'bookable', false
    );
  END IF;

  IF v_op_date.status = 'closed' THEN
    RETURN jsonb_build_object(
      'error', 'date_closed',
      'message', 'This date is not available for booking',
      'session_name', v_session.name,
      'date', p_date::TEXT,
      'bookable', false
    );
  END IF;

  -- 4. Apply effective configuration (override or session default)
  SELECT * INTO v_override
  FROM public.session_date_overrides
  WHERE operating_date_id = v_op_date.id
    AND session_id = v_session.id;

  IF FOUND THEN
    -- Override exists — check if it closes this session/date
    IF v_override.status = 'closed' THEN
      RETURN jsonb_build_object(
        'error', 'session_date_closed',
        'message', 'This session is not available on this date',
        'session_name', v_session.name,
        'date', p_date::TEXT,
        'bookable', false
      );
    END IF;
    v_eff_capacity   := COALESCE(v_override.capacity_override, v_session.capacity);
    v_eff_price      := COALESCE(v_override.price_override, v_session.price);
    v_eff_start_time := COALESCE(v_override.start_time_override, v_session.start_time);
    v_eff_end_time   := COALESCE(v_override.end_time_override, v_session.end_time);
  ELSE
    v_eff_capacity   := v_session.capacity;
    v_eff_price      := v_session.price;
    v_eff_start_time := v_session.start_time;
    v_eff_end_time   := v_session.end_time;
  END IF;

  -- 5. Count confirmed guests
  SELECT COALESCE(SUM(guest_count), 0) INTO v_confirmed_count
  FROM public.bookings
  WHERE operating_date_id = v_op_date.id
    AND session_id = v_session.id
    AND status = 'confirmed';

  -- 6. Count active temporary holds (payment_pending AND not expired)
  SELECT COALESCE(SUM(guest_count), 0) INTO v_hold_count
  FROM public.bookings
  WHERE operating_date_id = v_op_date.id
    AND session_id = v_session.id
    AND status = 'payment_pending'
    AND hold_expires_at > now();

  -- 7. Calculate remaining
  v_remaining := v_eff_capacity - v_confirmed_count - v_hold_count;
  IF v_remaining < 0 THEN v_remaining := 0; END IF;

  -- 8. Determine status
  IF v_remaining = 0 THEN
    v_status   := 'sold_out';
    v_bookable := false;
  ELSE
    v_status   := 'available';
    v_bookable := true;
  END IF;

  RETURN jsonb_build_object(
    'session_name',          v_session.name,
    'session_slug',          v_session.slug,
    'date',                  p_date::TEXT,
    'start_time',            to_char(v_eff_start_time, 'HH24:MI'),
    'end_time',              to_char(v_eff_end_time, 'HH24:MI'),
    'effective_capacity',    v_eff_capacity,
    'confirmed_guests',      v_confirmed_count,
    'active_hold_guests',    v_hold_count,
    'remaining_guests',      v_remaining,
    'effective_price',       v_eff_price,
    'currency',              v_session.currency,
    'availability_status',   v_status,
    'bookable',              v_bookable
  );
END;
$$;

-- =============================================================================
-- SECTION 3: ATOMIC BOOKING CREATION WITH ADVISORY LOCK
-- =============================================================================

CREATE OR REPLACE FUNCTION public.create_booking_hold(
  p_date          DATE,
  p_session_slug  TEXT,
  p_guest_count   INT,
  p_customer_name TEXT,
  p_customer_email TEXT,
  p_customer_phone TEXT,
  p_country       TEXT DEFAULT NULL,
  p_notes         TEXT DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_session         RECORD;
  v_op_date         RECORD;
  v_override        RECORD;
  v_eff_capacity    INT;
  v_eff_price       NUMERIC;
  v_eff_start_time  TIME;
  v_eff_end_time    TIME;
  v_confirmed_count INT;
  v_hold_count      INT;
  v_remaining       INT;
  v_customer_id     UUID;
  v_booking_id      UUID;
  v_booking_ref     TEXT;
  v_total_amount    NUMERIC;
  v_lock_key        BIGINT;
BEGIN
  -- 1. Basic input validation
  IF p_guest_count < 1 THEN
    RETURN jsonb_build_object('error', 'invalid_guest_count', 'message', 'Guest count must be at least 1');
  END IF;
  IF p_guest_count > 20 THEN
    RETURN jsonb_build_object('error', 'invalid_guest_count', 'message', 'Guest count cannot exceed 20');
  END IF;
  IF p_date < CURRENT_DATE THEN
    RETURN jsonb_build_object('error', 'past_date', 'message', 'Cannot book for past dates');
  END IF;
  IF p_customer_name IS NULL OR trim(p_customer_name) = '' THEN
    RETURN jsonb_build_object('error', 'invalid_input', 'message', 'Customer name is required');
  END IF;
  IF p_customer_email IS NULL OR trim(p_customer_email) = '' THEN
    RETURN jsonb_build_object('error', 'invalid_input', 'message', 'Customer email is required');
  END IF;

  -- 2. Fetch session
  SELECT * INTO v_session FROM public.sessions WHERE slug = p_session_slug;
  IF NOT FOUND THEN
    RETURN jsonb_build_object('error', 'session_not_found', 'message', 'Session not found');
  END IF;
  IF NOT v_session.active THEN
    RETURN jsonb_build_object('error', 'session_inactive', 'message', 'This session is not currently active');
  END IF;

  -- 3. Fetch operating date
  SELECT * INTO v_op_date FROM public.operating_dates WHERE operating_date = p_date;
  IF NOT FOUND THEN
    RETURN jsonb_build_object('error', 'no_operating_date', 'message', 'No availability found for this date');
  END IF;
  IF v_op_date.status = 'closed' THEN
    RETURN jsonb_build_object('error', 'date_closed', 'message', 'This date is not available for booking');
  END IF;

  -- 4. Check session/date override
  SELECT * INTO v_override
  FROM public.session_date_overrides
  WHERE operating_date_id = v_op_date.id AND session_id = v_session.id;

  IF FOUND AND v_override.status = 'closed' THEN
    RETURN jsonb_build_object('error', 'session_date_closed', 'message', 'This session is not available on this date');
  END IF;

  IF FOUND THEN
    v_eff_capacity   := COALESCE(v_override.capacity_override, v_session.capacity);
    v_eff_price      := COALESCE(v_override.price_override, v_session.price);
    v_eff_start_time := COALESCE(v_override.start_time_override, v_session.start_time);
    v_eff_end_time   := COALESCE(v_override.end_time_override, v_session.end_time);
  ELSE
    v_eff_capacity   := v_session.capacity;
    v_eff_price      := v_session.price;
    v_eff_start_time := v_session.start_time;
    v_eff_end_time   := v_session.end_time;
  END IF;

  -- 5. Acquire advisory lock keyed to (operating_date_id, session_id) to prevent race conditions
  -- Convert UUIDs to a stable bigint lock key
  v_lock_key := abs(('x' || substr(v_op_date.id::TEXT, 1, 8))::bit(32)::bigint) +
                abs(('x' || substr(v_session.id::TEXT, 1, 8))::bit(32)::bigint);
  PERFORM pg_advisory_xact_lock(v_lock_key);

  -- 6. Re-count inside the lock (fresh counts, not cached)
  SELECT COALESCE(SUM(guest_count), 0) INTO v_confirmed_count
  FROM public.bookings
  WHERE operating_date_id = v_op_date.id
    AND session_id = v_session.id
    AND status = 'confirmed';

  SELECT COALESCE(SUM(guest_count), 0) INTO v_hold_count
  FROM public.bookings
  WHERE operating_date_id = v_op_date.id
    AND session_id = v_session.id
    AND status = 'payment_pending'
    AND hold_expires_at > now();

  v_remaining := v_eff_capacity - v_confirmed_count - v_hold_count;

  -- 7. Validate guest count against remaining seats
  IF p_guest_count > v_remaining THEN
    IF v_remaining <= 0 THEN
      RETURN jsonb_build_object(
        'error', 'sold_out',
        'message', 'Sorry, this session is now fully booked. Please choose another date or session.',
        'remaining', 0
      );
    ELSE
      RETURN jsonb_build_object(
        'error', 'insufficient_seats',
        'message', 'Those seats were just taken. Only ' || v_remaining || ' seat(s) remaining. Please select a smaller group size.',
        'remaining', v_remaining
      );
    END IF;
  END IF;

  -- 8. Upsert customer (deduplicate by email)
  SELECT id INTO v_customer_id
  FROM public.customers
  WHERE lower(trim(email)) = lower(trim(p_customer_email))
  LIMIT 1;

  IF v_customer_id IS NULL THEN
    INSERT INTO public.customers (full_name, email, phone, country)
    VALUES (trim(p_customer_name), lower(trim(p_customer_email)), p_customer_phone, p_country)
    RETURNING id INTO v_customer_id;
  ELSE
    -- Update name/phone if customer already exists
    UPDATE public.customers
    SET full_name = trim(p_customer_name),
        phone     = COALESCE(p_customer_phone, phone),
        country   = COALESCE(p_country, country),
        updated_at = now()
    WHERE id = v_customer_id;
  END IF;

  -- 9. Calculate price snapshot
  v_total_amount := v_eff_price * p_guest_count;

  -- 10. Generate unique booking reference
  v_booking_ref := public.generate_booking_reference();

  -- 11. Create the booking hold
  INSERT INTO public.bookings (
    booking_reference,
    customer_id,
    operating_date_id,
    session_id,
    status,
    payment_status,
    guest_count,
    unit_price,
    total_amount,
    currency,
    source,
    hold_expires_at,
    customer_notes
  ) VALUES (
    v_booking_ref,
    v_customer_id,
    v_op_date.id,
    v_session.id,
    'payment_pending',
    'unpaid',
    p_guest_count,
    v_eff_price,
    v_total_amount,
    v_session.currency,
    'direct',
    now() + interval '10 minutes',
    p_notes
  ) RETURNING id INTO v_booking_id;

  -- 12. Create primary booking_guest record
  INSERT INTO public.booking_guests (booking_id, full_name, email, phone)
  VALUES (v_booking_id, trim(p_customer_name), lower(trim(p_customer_email)), p_customer_phone);

  -- 13. Record booking event
  INSERT INTO public.booking_events (booking_id, event_type, payload)
  VALUES (
    v_booking_id,
    'BOOKING_HOLD_CREATED',
    jsonb_build_object(
      'booking_reference', v_booking_ref,
      'guest_count', p_guest_count,
      'unit_price', v_eff_price,
      'total_amount', v_total_amount,
      'hold_expires_at', (now() + interval '10 minutes')::TEXT
    )
  );

  -- 14. Return success payload
  RETURN jsonb_build_object(
    'success',            true,
    'booking_id',         v_booking_id,
    'booking_reference',  v_booking_ref,
    'session_name',       v_session.name,
    'session_slug',       v_session.slug,
    'date',               p_date::TEXT,
    'start_time',         to_char(v_eff_start_time, 'HH24:MI'),
    'end_time',           to_char(v_eff_end_time, 'HH24:MI'),
    'guest_count',        p_guest_count,
    'unit_price',         v_eff_price,
    'total_amount',       v_total_amount,
    'currency',           v_session.currency,
    'hold_expires_at',    (now() + interval '10 minutes')::TEXT,
    'customer_name',      trim(p_customer_name),
    'customer_email',     lower(trim(p_customer_email))
  );

EXCEPTION
  WHEN OTHERS THEN
    RETURN jsonb_build_object(
      'error', 'server_error',
      'message', 'An unexpected error occurred. Please try again.'
    );
END;
$$;

-- =============================================================================
-- SECTION 4: EXPIRE STALE HOLDS
-- =============================================================================

CREATE OR REPLACE FUNCTION public.expire_stale_holds()
RETURNS INT
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_expired_ids UUID[];
  v_count       INT;
BEGIN
  -- Collect IDs of expired holds
  SELECT array_agg(id) INTO v_expired_ids
  FROM public.bookings
  WHERE status = 'payment_pending'
    AND hold_expires_at < now();

  IF v_expired_ids IS NULL OR array_length(v_expired_ids, 1) = 0 THEN
    RETURN 0;
  END IF;

  -- Update status to expired
  UPDATE public.bookings
  SET status     = 'expired',
      updated_at = now()
  WHERE id = ANY(v_expired_ids);

  GET DIAGNOSTICS v_count = ROW_COUNT;

  -- Record expiry events
  INSERT INTO public.booking_events (booking_id, event_type, payload)
  SELECT id, 'BOOKING_EXPIRED', jsonb_build_object('expired_at', now()::TEXT)
  FROM public.bookings
  WHERE id = ANY(v_expired_ids);

  RETURN v_count;
END;
$$;

-- =============================================================================
-- SECTION 5: SECURE BOOKING LOOKUP
-- =============================================================================

CREATE OR REPLACE FUNCTION public.lookup_booking(
  p_booking_reference TEXT,
  p_customer_email    TEXT
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
STABLE
AS $$
DECLARE
  v_booking  RECORD;
  v_session  RECORD;
  v_op_date  RECORD;
BEGIN
  IF p_booking_reference IS NULL OR trim(p_booking_reference) = '' THEN
    RETURN jsonb_build_object('error', 'invalid_input', 'message', 'Booking reference is required');
  END IF;
  IF p_customer_email IS NULL OR trim(p_customer_email) = '' THEN
    RETURN jsonb_build_object('error', 'invalid_input', 'message', 'Email address is required');
  END IF;

  -- Fetch booking joined with customer
  SELECT b.*, c.full_name AS customer_name, c.email AS customer_email, c.phone AS customer_phone
  INTO v_booking
  FROM public.bookings b
  JOIN public.customers c ON c.id = b.customer_id
  WHERE upper(trim(b.booking_reference)) = upper(trim(p_booking_reference))
    AND lower(trim(c.email)) = lower(trim(p_customer_email));

  IF NOT FOUND THEN
    RETURN jsonb_build_object(
      'error', 'not_found',
      'message', 'No booking found with that reference and email combination'
    );
  END IF;

  -- Fetch session
  SELECT * INTO v_session FROM public.sessions WHERE id = v_booking.session_id;
  SELECT * INTO v_op_date FROM public.operating_dates WHERE id = v_booking.operating_date_id;

  RETURN jsonb_build_object(
    'booking_reference',  v_booking.booking_reference,
    'status',             v_booking.status,
    'payment_status',     v_booking.payment_status,
    'session_name',       v_session.name,
    'session_slug',       v_session.slug,
    'date',               v_op_date.operating_date::TEXT,
    'start_time',         to_char(v_session.start_time, 'HH24:MI'),
    'end_time',           to_char(v_session.end_time, 'HH24:MI'),
    'guest_count',        v_booking.guest_count,
    'unit_price',         v_booking.unit_price,
    'total_amount',       v_booking.total_amount,
    'currency',           v_booking.currency,
    'hold_expires_at',    v_booking.hold_expires_at::TEXT,
    'customer_name',      v_booking.customer_name,
    'customer_email',     v_booking.customer_email,
    'customer_phone',     v_booking.customer_phone,
    'created_at',         v_booking.created_at::TEXT
  );
END;
$$;

-- =============================================================================
-- SECTION 6: GET AVAILABILITY FOR DATE RANGE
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
    v_day_entry := jsonb_build_object('date', v_date_row.operating_date::TEXT, 'sessions', '[]'::JSONB);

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

-- =============================================================================
-- SECTION 7: RLS POLICIES FOR PUBLIC BOOKING OPERATIONS
-- =============================================================================

-- Allow public (anon) to call the RPC functions via PostgREST
-- The functions themselves are SECURITY DEFINER so they run with elevated privileges

-- bookings: allow anon INSERT via the RPC function only (not direct table access)
-- The create_booking_hold function handles all inserts as SECURITY DEFINER

-- customers: allow anon to read their own booking via lookup_booking RPC
-- No direct table access needed for public users

-- Ensure existing RLS on bookings allows the SECURITY DEFINER functions to work
-- (SECURITY DEFINER functions bypass RLS by default in PostgreSQL)

-- Add a policy so anon users can read their own booking by reference (for confirmation page)
DROP POLICY IF EXISTS "anon_read_own_booking_by_ref" ON public.bookings;
CREATE POLICY "anon_read_own_booking_by_ref"
ON public.bookings
FOR SELECT
TO anon
USING (false);
-- Public booking reads go through lookup_booking() RPC (SECURITY DEFINER), not direct table access

-- =============================================================================
-- SECTION 8: GRANT EXECUTE ON RPC FUNCTIONS TO ANON/AUTHENTICATED
-- =============================================================================

GRANT EXECUTE ON FUNCTION public.get_availability(DATE, TEXT) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.get_availability_range(DATE, DATE) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.create_booking_hold(DATE, TEXT, INT, TEXT, TEXT, TEXT, TEXT, TEXT) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.expire_stale_holds() TO authenticated;
GRANT EXECUTE ON FUNCTION public.lookup_booking(TEXT, TEXT) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.generate_booking_reference() TO authenticated;
