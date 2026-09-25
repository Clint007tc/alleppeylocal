-- =============================================================================
-- Hidden Road Tours — Booking Data Foundation
-- Migration: 20260925011041_booking_foundation.sql
-- =============================================================================
-- Tables created:
--   1. experiences
--   2. sessions
--   3. operating_dates
--   4. session_date_overrides
--   5. customers
--   6. bookings
--   7. booking_guests
--   8. payments
--   9. booking_events
--  10. admin_audit_log
-- =============================================================================

-- =============================================================================
-- SECTION 1: ENUM TYPES
-- =============================================================================

DROP TYPE IF EXISTS public.operating_date_status CASCADE;
CREATE TYPE public.operating_date_status AS ENUM ('open', 'closed');

DROP TYPE IF EXISTS public.session_override_status CASCADE;
CREATE TYPE public.session_override_status AS ENUM ('open', 'closed');

DROP TYPE IF EXISTS public.booking_status CASCADE;
CREATE TYPE public.booking_status AS ENUM (
  'pending',
  'payment_pending',
  'confirmed',
  'cancelled',
  'expired',
  'completed',
  'no_show',
  'refund_pending',
  'refunded'
);

DROP TYPE IF EXISTS public.payment_status CASCADE;
CREATE TYPE public.payment_status AS ENUM (
  'unpaid',
  'created',
  'authorized',
  'captured',
  'failed',
  'refunded',
  'partially_refunded'
);

DROP TYPE IF EXISTS public.booking_source CASCADE;
CREATE TYPE public.booking_source AS ENUM (
  'direct',
  'whatsapp',
  'admin',
  'klook',
  'viator',
  'getyourguide',
  'other'
);

DROP TYPE IF EXISTS public.payment_provider CASCADE;
CREATE TYPE public.payment_provider AS ENUM (
  'razorpay',
  'stripe',
  'manual',
  'other'
);

DROP TYPE IF EXISTS public.payment_record_status CASCADE;
CREATE TYPE public.payment_record_status AS ENUM (
  'created',
  'authorized',
  'captured',
  'failed',
  'refunded',
  'partially_refunded'
);

-- =============================================================================
-- SECTION 2: CORE TABLES (no foreign keys first)
-- =============================================================================

-- 1. experiences
CREATE TABLE IF NOT EXISTS public.experiences (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name        TEXT NOT NULL,
  slug        TEXT NOT NULL UNIQUE,
  description TEXT,
  active      BOOLEAN NOT NULL DEFAULT true,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 2. customers
CREATE TABLE IF NOT EXISTS public.customers (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name  TEXT NOT NULL,
  email      TEXT,
  phone      TEXT,
  country    TEXT,
  notes      TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 3. operating_dates
CREATE TABLE IF NOT EXISTS public.operating_dates (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  operating_date DATE NOT NULL UNIQUE,
  status         public.operating_date_status NOT NULL DEFAULT 'open',
  notes          TEXT,
  created_at     TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at     TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- =============================================================================
-- SECTION 3: DEPENDENT TABLES (require parent tables above)
-- =============================================================================

-- 4. sessions (depends on experiences)
CREATE TABLE IF NOT EXISTS public.sessions (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  experience_id UUID NOT NULL REFERENCES public.experiences(id) ON DELETE CASCADE,
  name          TEXT NOT NULL,
  slug          TEXT NOT NULL UNIQUE,
  start_time    TIME NOT NULL,
  end_time      TIME NOT NULL,
  capacity      INTEGER NOT NULL CHECK (capacity > 0),
  price         NUMERIC(10, 2) NOT NULL CHECK (price >= 0),
  currency      TEXT NOT NULL DEFAULT 'USD',
  active        BOOLEAN NOT NULL DEFAULT true,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 5. session_date_overrides (depends on operating_dates + sessions)
CREATE TABLE IF NOT EXISTS public.session_date_overrides (
  id                   UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  operating_date_id    UUID NOT NULL REFERENCES public.operating_dates(id) ON DELETE CASCADE,
  session_id           UUID NOT NULL REFERENCES public.sessions(id) ON DELETE CASCADE,
  price_override       NUMERIC(10, 2),
  capacity_override    INTEGER CHECK (capacity_override IS NULL OR capacity_override > 0),
  start_time_override  TIME,
  end_time_override    TIME,
  status               public.session_override_status,
  notes                TEXT,
  created_at           TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at           TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (operating_date_id, session_id)
);

-- 6. bookings (depends on customers, operating_dates, sessions)
CREATE TABLE IF NOT EXISTS public.bookings (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_reference TEXT NOT NULL UNIQUE,
  customer_id       UUID NOT NULL REFERENCES public.customers(id) ON DELETE RESTRICT,
  operating_date_id UUID NOT NULL REFERENCES public.operating_dates(id) ON DELETE RESTRICT,
  session_id        UUID NOT NULL REFERENCES public.sessions(id) ON DELETE RESTRICT,
  status            public.booking_status NOT NULL DEFAULT 'pending',
  payment_status    public.payment_status NOT NULL DEFAULT 'unpaid',
  guest_count       INTEGER NOT NULL CHECK (guest_count > 0),
  -- Snapshot prices — never recalculate from session after booking is created
  unit_price        NUMERIC(10, 2) NOT NULL,
  total_amount      NUMERIC(10, 2) NOT NULL,
  currency          TEXT NOT NULL DEFAULT 'USD',
  source            public.booking_source NOT NULL DEFAULT 'direct',
  hold_expires_at   TIMESTAMPTZ,
  customer_notes    TEXT,
  internal_notes    TEXT,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at        TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 7. booking_guests (depends on bookings)
CREATE TABLE IF NOT EXISTS public.booking_guests (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id UUID NOT NULL REFERENCES public.bookings(id) ON DELETE CASCADE,
  full_name  TEXT NOT NULL,
  email      TEXT,
  phone      TEXT,
  age_group  TEXT,
  notes      TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 8. payments (depends on bookings)
CREATE TABLE IF NOT EXISTS public.payments (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id          UUID NOT NULL REFERENCES public.bookings(id) ON DELETE RESTRICT,
  provider            public.payment_provider NOT NULL DEFAULT 'razorpay',
  provider_order_id   TEXT,
  provider_payment_id TEXT,
  amount              NUMERIC(10, 2) NOT NULL,
  currency            TEXT NOT NULL DEFAULT 'USD',
  status              public.payment_record_status NOT NULL DEFAULT 'created',
  signature_verified  BOOLEAN NOT NULL DEFAULT false,
  captured_at         TIMESTAMPTZ,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at          TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 9. booking_events (depends on bookings)
CREATE TABLE IF NOT EXISTS public.booking_events (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id UUID NOT NULL REFERENCES public.bookings(id) ON DELETE CASCADE,
  event_type TEXT NOT NULL,
  payload    JSONB NOT NULL DEFAULT '{}'::JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 10. admin_audit_log
CREATE TABLE IF NOT EXISTS public.admin_audit_log (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  admin_user_id UUID,
  action        TEXT NOT NULL,
  entity_type   TEXT NOT NULL,
  entity_id     UUID,
  old_value     JSONB,
  new_value     JSONB,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- =============================================================================
-- SECTION 4: INDEXES
-- =============================================================================

-- experiences
CREATE INDEX IF NOT EXISTS idx_experiences_slug   ON public.experiences(slug);
CREATE INDEX IF NOT EXISTS idx_experiences_active ON public.experiences(active);

-- sessions
CREATE INDEX IF NOT EXISTS idx_sessions_experience_id ON public.sessions(experience_id);
CREATE INDEX IF NOT EXISTS idx_sessions_active        ON public.sessions(active);
CREATE INDEX IF NOT EXISTS idx_sessions_slug          ON public.sessions(slug);

-- operating_dates
CREATE INDEX IF NOT EXISTS idx_operating_dates_date   ON public.operating_dates(operating_date);
CREATE INDEX IF NOT EXISTS idx_operating_dates_status ON public.operating_dates(status);

-- session_date_overrides
CREATE INDEX IF NOT EXISTS idx_sdo_operating_date_id ON public.session_date_overrides(operating_date_id);
CREATE INDEX IF NOT EXISTS idx_sdo_session_id        ON public.session_date_overrides(session_id);

-- customers
CREATE INDEX IF NOT EXISTS idx_customers_email ON public.customers(email);
CREATE INDEX IF NOT EXISTS idx_customers_phone ON public.customers(phone);

-- bookings
CREATE INDEX IF NOT EXISTS idx_bookings_booking_reference  ON public.bookings(booking_reference);
CREATE INDEX IF NOT EXISTS idx_bookings_customer_id        ON public.bookings(customer_id);
CREATE INDEX IF NOT EXISTS idx_bookings_operating_date_id  ON public.bookings(operating_date_id);
CREATE INDEX IF NOT EXISTS idx_bookings_session_id         ON public.bookings(session_id);
CREATE INDEX IF NOT EXISTS idx_bookings_status             ON public.bookings(status);
CREATE INDEX IF NOT EXISTS idx_bookings_payment_status     ON public.bookings(payment_status);
CREATE INDEX IF NOT EXISTS idx_bookings_created_at         ON public.bookings(created_at);

-- booking_guests
CREATE INDEX IF NOT EXISTS idx_booking_guests_booking_id ON public.booking_guests(booking_id);

-- payments
CREATE INDEX IF NOT EXISTS idx_payments_booking_id          ON public.payments(booking_id);
CREATE INDEX IF NOT EXISTS idx_payments_provider_order_id   ON public.payments(provider_order_id);
CREATE INDEX IF NOT EXISTS idx_payments_provider_payment_id ON public.payments(provider_payment_id);

-- booking_events
CREATE INDEX IF NOT EXISTS idx_booking_events_booking_id  ON public.booking_events(booking_id);
CREATE INDEX IF NOT EXISTS idx_booking_events_event_type  ON public.booking_events(event_type);
CREATE INDEX IF NOT EXISTS idx_booking_events_created_at  ON public.booking_events(created_at);

-- admin_audit_log
CREATE INDEX IF NOT EXISTS idx_admin_audit_log_admin_user_id ON public.admin_audit_log(admin_user_id);
CREATE INDEX IF NOT EXISTS idx_admin_audit_log_entity_type   ON public.admin_audit_log(entity_type);
CREATE INDEX IF NOT EXISTS idx_admin_audit_log_entity_id     ON public.admin_audit_log(entity_id);
CREATE INDEX IF NOT EXISTS idx_admin_audit_log_created_at    ON public.admin_audit_log(created_at);

-- =============================================================================
-- SECTION 5: updated_at TRIGGER FUNCTION
-- =============================================================================

CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

-- Attach trigger to all tables with updated_at
DROP TRIGGER IF EXISTS trg_experiences_updated_at ON public.experiences;
CREATE TRIGGER trg_experiences_updated_at
  BEFORE UPDATE ON public.experiences
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_sessions_updated_at ON public.sessions;
CREATE TRIGGER trg_sessions_updated_at
  BEFORE UPDATE ON public.sessions
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_operating_dates_updated_at ON public.operating_dates;
CREATE TRIGGER trg_operating_dates_updated_at
  BEFORE UPDATE ON public.operating_dates
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_session_date_overrides_updated_at ON public.session_date_overrides;
CREATE TRIGGER trg_session_date_overrides_updated_at
  BEFORE UPDATE ON public.session_date_overrides
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_customers_updated_at ON public.customers;
CREATE TRIGGER trg_customers_updated_at
  BEFORE UPDATE ON public.customers
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_bookings_updated_at ON public.bookings;
CREATE TRIGGER trg_bookings_updated_at
  BEFORE UPDATE ON public.bookings
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_payments_updated_at ON public.payments;
CREATE TRIGGER trg_payments_updated_at
  BEFORE UPDATE ON public.payments
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- =============================================================================
-- SECTION 6: HELPER FUNCTIONS FOR RLS
-- =============================================================================

-- Check if the current request is from an authenticated admin
-- Admin role is stored in auth.users app_metadata (set server-side only)
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
AS $$
  SELECT EXISTS (
    SELECT 1 FROM auth.users
    WHERE id = auth.uid()
      AND (
        raw_app_meta_data->>'role' = 'admin'
        OR raw_user_meta_data->>'role' = 'admin'
      )
  )
$$;

-- =============================================================================
-- SECTION 7: ENABLE ROW LEVEL SECURITY
-- =============================================================================

ALTER TABLE public.experiences           ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sessions              ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.operating_dates       ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.session_date_overrides ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.customers             ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bookings              ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.booking_guests        ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments              ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.booking_events        ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_audit_log       ENABLE ROW LEVEL SECURITY;

-- =============================================================================
-- SECTION 8: RLS POLICIES
-- =============================================================================

-- ---- experiences ----
-- Public can read active experiences (needed for website)
DROP POLICY IF EXISTS "public_read_active_experiences" ON public.experiences;
CREATE POLICY "public_read_active_experiences"
  ON public.experiences
  FOR SELECT
  TO public
  USING (active = true);

-- Admins have full access
DROP POLICY IF EXISTS "admin_all_experiences" ON public.experiences;
CREATE POLICY "admin_all_experiences"
  ON public.experiences
  FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- ---- sessions ----
-- Public can read active sessions (needed for website pricing/times)
DROP POLICY IF EXISTS "public_read_active_sessions" ON public.sessions;
CREATE POLICY "public_read_active_sessions"
  ON public.sessions
  FOR SELECT
  TO public
  USING (active = true);

-- Admins have full access
DROP POLICY IF EXISTS "admin_all_sessions" ON public.sessions;
CREATE POLICY "admin_all_sessions"
  ON public.sessions
  FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- ---- operating_dates ----
-- Public can read open operating dates (needed for availability calendar)
DROP POLICY IF EXISTS "public_read_open_operating_dates" ON public.operating_dates;
CREATE POLICY "public_read_open_operating_dates"
  ON public.operating_dates
  FOR SELECT
  TO public
  USING (status = 'open');

-- Admins have full access
DROP POLICY IF EXISTS "admin_all_operating_dates" ON public.operating_dates;
CREATE POLICY "admin_all_operating_dates"
  ON public.operating_dates
  FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- ---- session_date_overrides ----
-- Public can read overrides (needed to show correct price/time for a date)
DROP POLICY IF EXISTS "public_read_session_date_overrides" ON public.session_date_overrides;
CREATE POLICY "public_read_session_date_overrides"
  ON public.session_date_overrides
  FOR SELECT
  TO public
  USING (true);

-- Admins have full access
DROP POLICY IF EXISTS "admin_all_session_date_overrides" ON public.session_date_overrides;
CREATE POLICY "admin_all_session_date_overrides"
  ON public.session_date_overrides
  FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- ---- customers ----
-- No public access — admin only
DROP POLICY IF EXISTS "admin_all_customers" ON public.customers;
CREATE POLICY "admin_all_customers"
  ON public.customers
  FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- ---- bookings ----
-- No public access — admin only
-- (Future: server-side functions will create bookings on behalf of customers)
DROP POLICY IF EXISTS "admin_all_bookings" ON public.bookings;
CREATE POLICY "admin_all_bookings"
  ON public.bookings
  FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- ---- booking_guests ----
-- Admin only
DROP POLICY IF EXISTS "admin_all_booking_guests" ON public.booking_guests;
CREATE POLICY "admin_all_booking_guests"
  ON public.booking_guests
  FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- ---- payments ----
-- Admin only
DROP POLICY IF EXISTS "admin_all_payments" ON public.payments;
CREATE POLICY "admin_all_payments"
  ON public.payments
  FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- ---- booking_events ----
-- Admin only
DROP POLICY IF EXISTS "admin_all_booking_events" ON public.booking_events;
CREATE POLICY "admin_all_booking_events"
  ON public.booking_events
  FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- ---- admin_audit_log ----
-- Admin read only (no delete/update — immutable audit trail)
DROP POLICY IF EXISTS "admin_read_audit_log" ON public.admin_audit_log;
CREATE POLICY "admin_read_audit_log"
  ON public.admin_audit_log
  FOR SELECT
  TO authenticated
  USING (public.is_admin());

DROP POLICY IF EXISTS "admin_insert_audit_log" ON public.admin_audit_log;
CREATE POLICY "admin_insert_audit_log"
  ON public.admin_audit_log
  FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());

-- =============================================================================
-- SECTION 9: SEED DATA
-- =============================================================================

DO $$
DECLARE
  morning_exp_id UUID;
  evening_exp_id UUID;
  morning_session_id UUID;
  evening_session_id UUID;
BEGIN

  -- ---- experiences ----
  -- Insert Morning Experience (idempotent via slug unique constraint)
  INSERT INTO public.experiences (id, name, slug, description, active)
  VALUES (
    gen_random_uuid(),
    'Morning Experience',
    'morning-experience',
    'Start your day as Alleppey wakes up. Watch the sunrise over the backwaters, meet local fishermen, see traditional toddy tapping, ride through the paddy fields of Kuttanad and finish with an authentic private Kerala breakfast.',
    true
  )
  ON CONFLICT (slug) DO NOTHING;

  -- Insert Evening Experience
  INSERT INTO public.experiences (id, name, slug, description, active)
  VALUES (
    gen_random_uuid(),
    'Evening Experience',
    'evening-experience',
    'Leave the usual sightseeing behind and spend an evening experiencing Alleppey through the people, food, beaches and stories that make the town unique. When the day slows down, Alleppey comes alive.',
    true
  )
  ON CONFLICT (slug) DO NOTHING;

  -- Retrieve IDs for use in sessions
  SELECT id INTO morning_exp_id FROM public.experiences WHERE slug = 'morning-experience' LIMIT 1;
  SELECT id INTO evening_exp_id FROM public.experiences WHERE slug = 'evening-experience' LIMIT 1;

  -- ---- sessions ----
  -- Morning session: 05:30–10:30, 10 guests, $30 USD
  INSERT INTO public.sessions (
    id, experience_id, name, slug,
    start_time, end_time, capacity, price, currency, active
  )
  VALUES (
    gen_random_uuid(),
    morning_exp_id,
    'Morning',
    'morning',
    '05:30:00',
    '10:30:00',
    10,
    30.00,
    'USD',
    true
  )
  ON CONFLICT (slug) DO NOTHING;

  -- Evening session: 15:30–21:00, 10 guests, $34 USD
  INSERT INTO public.sessions (
    id, experience_id, name, slug,
    start_time, end_time, capacity, price, currency, active
  )
  VALUES (
    gen_random_uuid(),
    evening_exp_id,
    'Evening',
    'evening',
    '15:30:00',
    '21:00:00',
    10,
    34.00,
    'USD',
    true
  )
  ON CONFLICT (slug) DO NOTHING;

EXCEPTION
  WHEN OTHERS THEN
    RAISE NOTICE 'Seed data insertion failed: %', SQLERRM;
END $$;

-- =============================================================================
-- END OF MIGRATION
-- =============================================================================
-- Business timezone: Asia/Kolkata (IST, UTC+5:30)
-- All session times stored as local Kerala time (no UTC conversion).
-- Effective session config = override value if present, else session default.
-- Booking unit_price and total_amount are price snapshots — never recalculated.
-- =============================================================================
