-- ============================================================
-- FIX: Replace auth.users reference in shop_qr_codes admin RLS policy
-- with auth.jwt() app_metadata check (same pattern as step4a and fix_admin_rls)
-- Root cause: shop_qr_codes_admin_all in 20261002230000_pod_merchandise_rebuild.sql
-- used EXISTS (SELECT 1 FROM auth.users ...) which causes
-- "permission denied for table users" when the authenticated role
-- tries to INSERT into shop_qr_codes.
-- NO table structure changes. NO data changes.
-- ============================================================

-- Drop the broken policy that references auth.users
DROP POLICY IF EXISTS "shop_qr_codes_admin_all" ON public.shop_qr_codes;

-- Create the correct admin policy using JWT app_metadata
-- (same pattern used by shop_catalogs, shop_products, product_variants, shops, shop_orders)
CREATE POLICY "shop_qr_codes_admin_all"
  ON public.shop_qr_codes
  FOR ALL
  TO authenticated
  USING (
    (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
  )
  WITH CHECK (
    (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
  );

-- Ensure the public read policy is correct (active + not revoked)
DROP POLICY IF EXISTS "shop_qr_codes_public_read" ON public.shop_qr_codes;
CREATE POLICY "shop_qr_codes_public_read"
  ON public.shop_qr_codes
  FOR SELECT
  TO public
  USING (active = true AND revoked_at IS NULL);
