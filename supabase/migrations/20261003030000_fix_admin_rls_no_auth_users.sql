-- ============================================================
-- FIX: Replace auth.users references in admin RLS policies
-- with auth.jwt() app_metadata check (same pattern as step4a)
-- Affects: shops, shop_orders, shop_order_items, shop_order_events
-- NO table structure changes. NO data changes.
-- ============================================================

-- -------------------------------------------------------
-- 1. shops — admin policy
-- -------------------------------------------------------
DROP POLICY IF EXISTS "shops_admin_all" ON public.shops;

CREATE POLICY "shops_admin_all"
  ON public.shops
  FOR ALL
  TO authenticated
  USING (
    (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
  )
  WITH CHECK (
    (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
  );

-- -------------------------------------------------------
-- 2. shop_orders — admin policy
-- -------------------------------------------------------
DROP POLICY IF EXISTS "shop_orders_admin_all" ON public.shop_orders;

CREATE POLICY "shop_orders_admin_all"
  ON public.shop_orders
  FOR ALL
  TO authenticated
  USING (
    (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
  )
  WITH CHECK (
    (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
  );

-- -------------------------------------------------------
-- 3. shop_order_items — admin policy
-- -------------------------------------------------------
DROP POLICY IF EXISTS "shop_order_items_admin_all" ON public.shop_order_items;

CREATE POLICY "shop_order_items_admin_all"
  ON public.shop_order_items
  FOR ALL
  TO authenticated
  USING (
    (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
  )
  WITH CHECK (
    (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
  );

-- -------------------------------------------------------
-- 4. shop_order_events — admin policy (if table exists)
-- -------------------------------------------------------
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.tables
    WHERE table_schema = 'public' AND table_name = 'shop_order_events'
  ) THEN
    EXECUTE $policy$
      DROP POLICY IF EXISTS "shop_order_events_admin_all" ON public.shop_order_events;
      CREATE POLICY "shop_order_events_admin_all"
        ON public.shop_order_events
        FOR ALL
        TO authenticated
        USING (
          (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
        )
        WITH CHECK (
          (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
        );
    $policy$;
  END IF;
END $$;
