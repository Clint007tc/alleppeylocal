-- ============================================================
-- FIX: Public RLS policy for shop_products must filter by
-- product_status = 'active' in addition to active = true.
-- This ensures DRAFT and INACTIVE products are never exposed
-- to public users even if active boolean is true.
-- ============================================================

-- Drop and recreate the public read policy for shop_products
DROP POLICY IF EXISTS "shop_products_public_read" ON public.shop_products;
CREATE POLICY "shop_products_public_read"
  ON public.shop_products FOR SELECT TO public
  USING (active = true AND product_status = 'active'::public.product_status);

-- Also ensure the public shops read policy only shows active shops
DROP POLICY IF EXISTS "shops_public_read" ON public.shops;
CREATE POLICY "shops_public_read"
  ON public.shops FOR SELECT TO public
  USING (active = true);

-- Ensure product_variants public read only shows active variants
-- (already correct but re-confirm)
DROP POLICY IF EXISTS "product_variants_public_read" ON public.product_variants;
CREATE POLICY "product_variants_public_read"
  ON public.product_variants FOR SELECT TO public
  USING (active = true);

-- Ensure shop_qr_codes public read only shows active (non-revoked) QR codes
DROP POLICY IF EXISTS "shop_qr_codes_public_read" ON public.shop_qr_codes;
CREATE POLICY "shop_qr_codes_public_read"
  ON public.shop_qr_codes FOR SELECT TO public
  USING (active = true AND revoked_at IS NULL);
