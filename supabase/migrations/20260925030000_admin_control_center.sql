-- =============================================================================
-- Hidden Road Tours — Admin Control Center
-- Migration: 20260925030000_admin_control_center.sql
-- =============================================================================
-- Functions created:
--   1. is_admin()                         — checks auth.users raw_app_meta_data role
--   2. admin_update_session()             — update session with audit log
--   3. admin_update_capacity()            — capacity update with committed-guest guard
--   4. admin_upsert_operating_date()      — open/close/block dates
--   5. admin_upsert_date_override()       — date-specific session overrides
--   6. admin_cancel_booking()             — cancel booking, preserve record
--   7. admin_update_booking_status()      — update booking status
--   8. admin_create_booking()             — manual admin booking (same engine)
--   9. get_today_dashboard_stats()        — today's stats for dashboard
--  10. get_availability_range()           — batch availability for calendar
-- =============================================================================

-- =============================================================================
-- SECTION 1: ADMIN ROLE HELPER FUNCTION
-- =============================================================================

CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
AS $$
  SELECT EXISTS (
    SELECT 1 FROM auth.users
    WHERE id = auth.uid()
      AND raw_app_meta_data->>'role' = 'admin'
  )
$$;

-- =============================================================================
-- SECTION 2: RLS POLICIES FOR ADMIN ACCESS
-- =============================================================================

-- Enable RLS on admin_audit_log (already enabled, but ensure)
ALTER TABLE public.admin_audit_log ENABLE ROW LEVEL SECURITY;

-- Admin audit log: admins can read, system inserts (SECURITY DEFINER functions)
DROP POLICY IF EXISTS "admin_read_audit_log" ON public.admin_audit_log;
CREATE POLICY "admin_read_audit_log"
ON public.admin_audit_log
FOR SELECT
TO authenticated
USING (public.is_admin());

-- No UPDATE or DELETE policies on audit log — immutable by design

-- Sessions: public read, admin write
DROP POLICY IF EXISTS "public_read_sessions" ON public.sessions;
CREATE POLICY "public_read_sessions"
ON public.sessions
FOR SELECT
TO public
USING (true);

DROP POLICY IF EXISTS "admin_write_sessions" ON public.sessions;
CREATE POLICY "admin_write_sessions"
ON public.sessions
FOR UPDATE
TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());

-- Operating dates: public read open dates, admin full access
DROP POLICY IF EXISTS "public_read_open_operating_dates" ON public.operating_dates;
CREATE POLICY "public_read_open_operating_dates"
ON public.operating_dates
FOR SELECT
TO public
USING (true);

DROP POLICY IF EXISTS "admin_manage_operating_dates" ON public.operating_dates;
CREATE POLICY "admin_manage_operating_dates"
ON public.operating_dates
FOR ALL
TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());

-- Session date overrides: public read, admin write
DROP POLICY IF EXISTS "public_read_session_overrides" ON public.session_date_overrides;
CREATE POLICY "public_read_session_overrides"
ON public.session_date_overrides
FOR SELECT
TO public
USING (true);

DROP POLICY IF EXISTS "admin_manage_session_overrides" ON public.session_date_overrides;
CREATE POLICY "admin_manage_session_overrides"
ON public.session_date_overrides
FOR ALL
TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());

-- Bookings: admin full access
DROP POLICY IF EXISTS "admin_manage_bookings" ON public.bookings;
CREATE POLICY "admin_manage_bookings"
ON public.bookings
FOR ALL
TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());

-- Customers: admin full access
DROP POLICY IF EXISTS "admin_manage_customers" ON public.customers;
CREATE POLICY "admin_manage_customers"
ON public.customers
FOR ALL
TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());

-- Booking events: admin read
DROP POLICY IF EXISTS "admin_read_booking_events" ON public.booking_events;
CREATE POLICY "admin_read_booking_events"
ON public.booking_events
FOR SELECT
TO authenticated
USING (public.is_admin());

-- Payments: admin read
DROP POLICY IF EXISTS "admin_read_payments" ON public.payments;
CREATE POLICY "admin_read_payments"
ON public.payments
FOR SELECT
TO authenticated
USING (public.is_admin());

-- Booking guests: admin read
DROP POLICY IF EXISTS "admin_read_booking_guests" ON public.booking_guests;
CREATE POLICY "admin_read_booking_guests"
ON public.booking_guests
FOR SELECT
TO authenticated
USING (public.is_admin());

-- =============================================================================
-- SECTION 3: ADMIN SESSION UPDATE WITH AUDIT LOG
-- =============================================================================

CREATE OR REPLACE FUNCTION public.admin_update_session(
  p_session_id   UUID,
  p_name         TEXT DEFAULT NULL,
  p_start_time   TIME DEFAULT NULL,
  p_end_time     TIME DEFAULT NULL,
  p_price        NUMERIC DEFAULT NULL,
  p_currency     TEXT DEFAULT NULL,
  p_active       BOOLEAN DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_old_session  RECORD;
  v_action       TEXT;
  v_old_val      JSONB;
  v_new_val      JSONB;
BEGIN
  -- Verify admin
  IF NOT public.is_admin() THEN
    RETURN jsonb_build_object('error', 'unauthorized', 'message', 'Admin access required');
  END IF;

  -- Fetch current session
  SELECT * INTO v_old_session FROM public.sessions WHERE id = p_session_id;
  IF NOT FOUND THEN
    RETURN jsonb_build_object('error', 'not_found', 'message', 'Session not found');
  END IF;

  -- Build old value snapshot
  v_old_val := jsonb_build_object(
    'name', v_old_session.name,
    'start_time', v_old_session.start_time::TEXT,
    'end_time', v_old_session.end_time::TEXT,
    'price', v_old_session.price,
    'currency', v_old_session.currency,
    'active', v_old_session.active
  );

  -- Determine action type for audit
  IF p_price IS NOT NULL AND p_price != v_old_session.price THEN
    v_action := 'PRICE_CHANGED';
  ELSIF p_start_time IS NOT NULL OR p_end_time IS NOT NULL THEN
    v_action := 'TIME_CHANGED';
  ELSIF p_active IS NOT NULL AND p_active != v_old_session.active THEN
    v_action := CASE WHEN p_active THEN 'SESSION_ENABLED' ELSE 'SESSION_DISABLED' END;
  ELSE
    v_action := 'SESSION_UPDATED';
  END IF;

  -- Apply updates (only non-null fields)
  UPDATE public.sessions SET
    name       = COALESCE(p_name, name),
    start_time = COALESCE(p_start_time, start_time),
    end_time   = COALESCE(p_end_time, end_time),
    price      = COALESCE(p_price, price),
    currency   = COALESCE(p_currency, currency),
    active     = COALESCE(p_active, active),
    updated_at = now()
  WHERE id = p_session_id;

  -- Build new value snapshot
  v_new_val := jsonb_build_object(
    'name', COALESCE(p_name, v_old_session.name),
    'start_time', COALESCE(p_start_time, v_old_session.start_time)::TEXT,
    'end_time', COALESCE(p_end_time, v_old_session.end_time)::TEXT,
    'price', COALESCE(p_price, v_old_session.price),
    'currency', COALESCE(p_currency, v_old_session.currency),
    'active', COALESCE(p_active, v_old_session.active)
  );

  -- Write audit log
  INSERT INTO public.admin_audit_log (admin_user_id, action, entity_type, entity_id, old_value, new_value)
  VALUES (auth.uid(), v_action, 'session', p_session_id, v_old_val, v_new_val);

  RETURN jsonb_build_object('success', true, 'action', v_action);
END;
$$;

-- =============================================================================
-- SECTION 4: ADMIN CAPACITY UPDATE WITH COMMITTED-GUEST GUARD
-- =============================================================================

CREATE OR REPLACE FUNCTION public.admin_update_capacity(
  p_session_id   UUID,
  p_new_capacity INTEGER
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_old_session     RECORD;
  v_committed_count INT;
BEGIN
  IF NOT public.is_admin() THEN
    RETURN jsonb_build_object('error', 'unauthorized', 'message', 'Admin access required');
  END IF;

  IF p_new_capacity < 1 THEN
    RETURN jsonb_build_object('error', 'invalid_capacity', 'message', 'Capacity must be at least 1');
  END IF;

  SELECT * INTO v_old_session FROM public.sessions WHERE id = p_session_id;
  IF NOT FOUND THEN
    RETURN jsonb_build_object('error', 'not_found', 'message', 'Session not found');
  END IF;

  -- Count committed guests (confirmed + active holds) across ALL future dates
  SELECT COALESCE(SUM(b.guest_count), 0) INTO v_committed_count
  FROM public.bookings b
  JOIN public.operating_dates od ON b.operating_date_id = od.id
  WHERE b.session_id = p_session_id
    AND od.operating_date >= CURRENT_DATE
    AND (
      b.status = 'confirmed'
      OR (b.status = 'payment_pending' AND b.hold_expires_at > now())
    );

  -- Guard: cannot reduce below committed
  IF p_new_capacity < v_committed_count THEN
    RETURN jsonb_build_object(
      'error', 'capacity_below_committed',
      'message', 'Capacity cannot be reduced below current committed guests.',
      'committed_guests', v_committed_count,
      'requested_capacity', p_new_capacity
    );
  END IF;

  UPDATE public.sessions SET
    capacity   = p_new_capacity,
    updated_at = now()
  WHERE id = p_session_id;

  INSERT INTO public.admin_audit_log (admin_user_id, action, entity_type, entity_id, old_value, new_value)
  VALUES (
    auth.uid(), 'CAPACITY_CHANGED', 'session', p_session_id,
    jsonb_build_object('capacity', v_old_session.capacity),
    jsonb_build_object('capacity', p_new_capacity)
  );

  RETURN jsonb_build_object('success', true, 'old_capacity', v_old_session.capacity, 'new_capacity', p_new_capacity);
END;
$$;

-- =============================================================================
-- SECTION 5: ADMIN OPERATING DATE MANAGEMENT
-- =============================================================================

CREATE OR REPLACE FUNCTION public.admin_upsert_operating_date(
  p_date   DATE,
  p_status TEXT,  -- 'open' or 'closed'
  p_notes  TEXT DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_existing RECORD;
  v_action   TEXT;
  v_id       UUID;
BEGIN
  IF NOT public.is_admin() THEN
    RETURN jsonb_build_object('error', 'unauthorized', 'message', 'Admin access required');
  END IF;

  IF p_status NOT IN ('open', 'closed') THEN
    RETURN jsonb_build_object('error', 'invalid_status', 'message', 'Status must be open or closed');
  END IF;

  SELECT * INTO v_existing FROM public.operating_dates WHERE operating_date = p_date;

  IF FOUND THEN
    v_action := CASE WHEN p_status = 'open' THEN 'DATE_OPENED' ELSE 'DATE_CLOSED' END;
    UPDATE public.operating_dates SET
      status     = p_status::public.operating_date_status,
      notes      = COALESCE(p_notes, notes),
      updated_at = now()
    WHERE operating_date = p_date
    RETURNING id INTO v_id;

    INSERT INTO public.admin_audit_log (admin_user_id, action, entity_type, entity_id, old_value, new_value)
    VALUES (
      auth.uid(), v_action, 'operating_date', v_existing.id,
      jsonb_build_object('date', p_date::TEXT, 'status', v_existing.status::TEXT),
      jsonb_build_object('date', p_date::TEXT, 'status', p_status)
    );
  ELSE
    v_action := CASE WHEN p_status = 'open' THEN 'DATE_OPENED' ELSE 'DATE_CLOSED' END;
    INSERT INTO public.operating_dates (operating_date, status, notes)
    VALUES (p_date, p_status::public.operating_date_status, p_notes)
    RETURNING id INTO v_id;

    INSERT INTO public.admin_audit_log (admin_user_id, action, entity_type, entity_id, old_value, new_value)
    VALUES (
      auth.uid(), v_action, 'operating_date', v_id,
      NULL,
      jsonb_build_object('date', p_date::TEXT, 'status', p_status)
    );
  END IF;

  RETURN jsonb_build_object('success', true, 'id', v_id, 'date', p_date::TEXT, 'status', p_status);
END;
$$;

-- =============================================================================
-- SECTION 6: ADMIN DATE-SPECIFIC SESSION OVERRIDE
-- =============================================================================

CREATE OR REPLACE FUNCTION public.admin_upsert_date_override(
  p_date              DATE,
  p_session_id        UUID,
  p_price_override    NUMERIC DEFAULT NULL,
  p_capacity_override INTEGER DEFAULT NULL,
  p_start_time        TIME DEFAULT NULL,
  p_end_time          TIME DEFAULT NULL,
  p_status            TEXT DEFAULT NULL,  -- 'open' or 'closed' or NULL
  p_notes             TEXT DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_op_date   RECORD;
  v_existing  RECORD;
  v_override_id UUID;
BEGIN
  IF NOT public.is_admin() THEN
    RETURN jsonb_build_object('error', 'unauthorized', 'message', 'Admin access required');
  END IF;

  -- Ensure operating date exists
  SELECT * INTO v_op_date FROM public.operating_dates WHERE operating_date = p_date;
  IF NOT FOUND THEN
    -- Auto-create as open
    INSERT INTO public.operating_dates (operating_date, status)
    VALUES (p_date, 'open')
    RETURNING * INTO v_op_date;
  END IF;

  SELECT * INTO v_existing
  FROM public.session_date_overrides
  WHERE operating_date_id = v_op_date.id AND session_id = p_session_id;

  IF FOUND THEN
    UPDATE public.session_date_overrides SET
      price_override      = p_price_override,
      capacity_override   = p_capacity_override,
      start_time_override = p_start_time,
      end_time_override   = p_end_time,
      status              = p_status::public.session_override_status,
      notes               = p_notes,
      updated_at          = now()
    WHERE id = v_existing.id
    RETURNING id INTO v_override_id;

    INSERT INTO public.admin_audit_log (admin_user_id, action, entity_type, entity_id, old_value, new_value)
    VALUES (
      auth.uid(), 'DATE_OVERRIDE_UPDATED', 'session_date_override', v_existing.id,
      jsonb_build_object(
        'price_override', v_existing.price_override,
        'capacity_override', v_existing.capacity_override,
        'start_time_override', v_existing.start_time_override::TEXT,
        'end_time_override', v_existing.end_time_override::TEXT,
        'status', v_existing.status::TEXT
      ),
      jsonb_build_object(
        'date', p_date::TEXT,
        'price_override', p_price_override,
        'capacity_override', p_capacity_override,
        'start_time_override', p_start_time::TEXT,
        'end_time_override', p_end_time::TEXT,
        'status', p_status
      )
    );
  ELSE
    INSERT INTO public.session_date_overrides
      (operating_date_id, session_id, price_override, capacity_override, start_time_override, end_time_override, status, notes)
    VALUES
      (v_op_date.id, p_session_id, p_price_override, p_capacity_override, p_start_time, p_end_time,
       p_status::public.session_override_status, p_notes)
    RETURNING id INTO v_override_id;

    INSERT INTO public.admin_audit_log (admin_user_id, action, entity_type, entity_id, old_value, new_value)
    VALUES (
      auth.uid(), 'DATE_OVERRIDE_CREATED', 'session_date_override', v_override_id,
      NULL,
      jsonb_build_object(
        'date', p_date::TEXT,
        'session_id', p_session_id,
        'price_override', p_price_override,
        'capacity_override', p_capacity_override,
        'start_time_override', p_start_time::TEXT,
        'end_time_override', p_end_time::TEXT,
        'status', p_status
      )
    );
  END IF;

  RETURN jsonb_build_object('success', true, 'override_id', v_override_id);
END;
$$;

-- =============================================================================
-- SECTION 7: ADMIN CANCEL BOOKING
-- =============================================================================

CREATE OR REPLACE FUNCTION public.admin_cancel_booking(
  p_booking_id UUID,
  p_reason     TEXT DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_booking RECORD;
BEGIN
  IF NOT public.is_admin() THEN
    RETURN jsonb_build_object('error', 'unauthorized', 'message', 'Admin access required');
  END IF;

  SELECT * INTO v_booking FROM public.bookings WHERE id = p_booking_id;
  IF NOT FOUND THEN
    RETURN jsonb_build_object('error', 'not_found', 'message', 'Booking not found');
  END IF;

  IF v_booking.status IN ('cancelled', 'expired', 'refunded') THEN
    RETURN jsonb_build_object('error', 'already_cancelled', 'message', 'Booking is already cancelled or expired');
  END IF;

  UPDATE public.bookings SET
    status     = 'cancelled',
    updated_at = now()
  WHERE id = p_booking_id;

  INSERT INTO public.booking_events (booking_id, event_type, payload)
  VALUES (p_booking_id, 'BOOKING_CANCELLED', jsonb_build_object('reason', p_reason, 'cancelled_by', 'admin', 'admin_user_id', auth.uid()));

  INSERT INTO public.admin_audit_log (admin_user_id, action, entity_type, entity_id, old_value, new_value)
  VALUES (
    auth.uid(), 'BOOKING_CANCELLED', 'booking', p_booking_id,
    jsonb_build_object('status', v_booking.status::TEXT),
    jsonb_build_object('status', 'cancelled', 'reason', p_reason)
  );

  RETURN jsonb_build_object('success', true, 'booking_reference', v_booking.booking_reference);
END;
$$;

-- =============================================================================
-- SECTION 8: ADMIN UPDATE BOOKING STATUS
-- =============================================================================

CREATE OR REPLACE FUNCTION public.admin_update_booking_status(
  p_booking_id UUID,
  p_status     TEXT,
  p_notes      TEXT DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_booking RECORD;
BEGIN
  IF NOT public.is_admin() THEN
    RETURN jsonb_build_object('error', 'unauthorized', 'message', 'Admin access required');
  END IF;

  IF p_status NOT IN ('confirmed', 'completed', 'no_show', 'payment_pending', 'cancelled') THEN
    RETURN jsonb_build_object('error', 'invalid_status', 'message', 'Invalid booking status');
  END IF;

  SELECT * INTO v_booking FROM public.bookings WHERE id = p_booking_id;
  IF NOT FOUND THEN
    RETURN jsonb_build_object('error', 'not_found', 'message', 'Booking not found');
  END IF;

  UPDATE public.bookings SET
    status         = p_status::public.booking_status,
    internal_notes = COALESCE(p_notes, internal_notes),
    updated_at     = now()
  WHERE id = p_booking_id;

  INSERT INTO public.booking_events (booking_id, event_type, payload)
  VALUES (p_booking_id, 'STATUS_CHANGED', jsonb_build_object(
    'old_status', v_booking.status::TEXT,
    'new_status', p_status,
    'notes', p_notes,
    'changed_by', 'admin'
  ));

  INSERT INTO public.admin_audit_log (admin_user_id, action, entity_type, entity_id, old_value, new_value)
  VALUES (
    auth.uid(), 'BOOKING_STATUS_CHANGED', 'booking', p_booking_id,
    jsonb_build_object('status', v_booking.status::TEXT),
    jsonb_build_object('status', p_status, 'notes', p_notes)
  );

  RETURN jsonb_build_object('success', true, 'booking_reference', v_booking.booking_reference, 'new_status', p_status);
END;
$$;

-- =============================================================================
-- SECTION 9: ADMIN CREATE BOOKING (uses same engine as public)
-- =============================================================================

CREATE OR REPLACE FUNCTION public.admin_create_booking(
  p_date          DATE,
  p_session_slug  TEXT,
  p_guest_count   INT,
  p_customer_name TEXT,
  p_customer_email TEXT,
  p_customer_phone TEXT,
  p_country       TEXT DEFAULT NULL,
  p_notes         TEXT DEFAULT NULL,
  p_confirm       BOOLEAN DEFAULT false
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_result JSONB;
  v_booking_id UUID;
BEGIN
  IF NOT public.is_admin() THEN
    RETURN jsonb_build_object('error', 'unauthorized', 'message', 'Admin access required');
  END IF;

  -- Use the same booking engine
  SELECT public.create_booking_hold(
    p_date, p_session_slug, p_guest_count,
    p_customer_name, p_customer_email, p_customer_phone,
    p_country, p_notes
  ) INTO v_result;

  IF v_result->>'error' IS NOT NULL THEN
    RETURN v_result;
  END IF;

  -- Update source to 'admin'
  v_booking_id := (v_result->>'booking_id')::UUID;
  UPDATE public.bookings SET
    source = 'admin',
    status = CASE WHEN p_confirm THEN 'confirmed' ELSE status END,
    updated_at = now()
  WHERE id = v_booking_id;

  INSERT INTO public.admin_audit_log (admin_user_id, action, entity_type, entity_id, old_value, new_value)
  VALUES (
    auth.uid(), 'BOOKING_CREATED', 'booking', v_booking_id,
    NULL,
    jsonb_build_object(
      'booking_reference', v_result->>'booking_reference',
      'date', p_date::TEXT,
      'session', p_session_slug,
      'guest_count', p_guest_count,
      'source', 'admin'
    )
  );

  RETURN v_result || jsonb_build_object('source', 'admin');
END;
$$;

-- =============================================================================
-- SECTION 10: TODAY'S DASHBOARD STATS
-- =============================================================================

CREATE OR REPLACE FUNCTION public.get_today_dashboard_stats()
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
STABLE
AS $$
DECLARE
  v_today          DATE := CURRENT_DATE;
  v_morning        RECORD;
  v_evening        RECORD;
  v_morning_avail  JSONB;
  v_evening_avail  JSONB;
  v_today_revenue  NUMERIC;
  v_upcoming_count INT;
  v_pending_count  INT;
BEGIN
  IF NOT public.is_admin() THEN
    RETURN jsonb_build_object('error', 'unauthorized', 'message', 'Admin access required');
  END IF;

  -- Fetch sessions
  SELECT * INTO v_morning FROM public.sessions WHERE slug = 'morning' LIMIT 1;
  SELECT * INTO v_evening FROM public.sessions WHERE slug = 'evening' LIMIT 1;

  -- Get availability for today
  IF v_morning.id IS NOT NULL THEN
    SELECT public.get_availability(v_today, 'morning') INTO v_morning_avail;
  END IF;
  IF v_evening.id IS NOT NULL THEN
    SELECT public.get_availability(v_today, 'evening') INTO v_evening_avail;
  END IF;

  -- Today's revenue from confirmed bookings
  SELECT COALESCE(SUM(b.total_amount), 0) INTO v_today_revenue
  FROM public.bookings b
  JOIN public.operating_dates od ON b.operating_date_id = od.id
  WHERE od.operating_date = v_today
    AND b.status IN ('confirmed', 'completed');

  -- Upcoming confirmed bookings (future dates)
  SELECT COUNT(*) INTO v_upcoming_count
  FROM public.bookings b
  JOIN public.operating_dates od ON b.operating_date_id = od.id
  WHERE od.operating_date > v_today
    AND b.status = 'confirmed';

  -- Payment pending (active holds)
  SELECT COUNT(*) INTO v_pending_count
  FROM public.bookings
  WHERE status = 'payment_pending'
    AND hold_expires_at > now();

  RETURN jsonb_build_object(
    'today', v_today::TEXT,
    'morning', v_morning_avail,
    'evening', v_evening_avail,
    'today_revenue', v_today_revenue,
    'upcoming_bookings', v_upcoming_count,
    'payment_pending', v_pending_count
  );
END;
$$;

-- =============================================================================
-- SECTION 11: AVAILABILITY RANGE FOR CALENDAR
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
  v_result    JSONB := '[]'::JSONB;
  v_date      DATE;
  v_morning   JSONB;
  v_evening   JSONB;
  v_day_entry JSONB;
BEGIN
  -- Limit range to 90 days
  IF p_end_date - p_start_date > 90 THEN
    p_end_date := p_start_date + 90;
  END IF;

  v_date := p_start_date;
  WHILE v_date <= p_end_date LOOP
    v_morning := public.get_availability(v_date, 'morning');
    v_evening := public.get_availability(v_date, 'evening');

    v_day_entry := jsonb_build_object(
      'date', v_date::TEXT,
      'morning', v_morning,
      'evening', v_evening
    );

    v_result := v_result || jsonb_build_array(v_day_entry);
    v_date := v_date + 1;
  END LOOP;

  RETURN v_result;
END;
$$;

-- =============================================================================
-- SECTION 12: INDEXES FOR ADMIN QUERIES
-- =============================================================================

CREATE INDEX IF NOT EXISTS idx_admin_audit_log_created_at ON public.admin_audit_log(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_admin_audit_log_admin_user_id ON public.admin_audit_log(admin_user_id);
CREATE INDEX IF NOT EXISTS idx_admin_audit_log_action ON public.admin_audit_log(action);
CREATE INDEX IF NOT EXISTS idx_bookings_status ON public.bookings(status);
CREATE INDEX IF NOT EXISTS idx_bookings_created_at ON public.bookings(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_bookings_source ON public.bookings(source);
