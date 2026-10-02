-- ============================================================
-- STEP 4: Storefront RLS — Full Visibility Chain
-- Ensures public queries enforce:
--   shop.active = true
--   AND catalog.active = true (when product has catalog_id)
--   AND product.active = true AND product_status = 'active'
--   AND variant.active = true (with parent chain)
-- ============================================================

-- -------------------------------------------------------
-- 1. shop_catalogs: public can only see active catalogs
--    belonging to active shops
-- -------------------------------------------------------
DROP POLICY IF EXISTS "shop_catalogs_public_read" ON public.shop_catalogs;
CREATE POLICY "shop_catalogs_public_read"
  ON public.shop_catalogs FOR SELECT TO public
  USING (
    active = true
    AND EXISTS (
      SELECT 1 FROM public.shops s
      WHERE s.id = shop_id AND s.active = true
    )
  );

-- -------------------------------------------------------
-- 2. shop_products: public can only see active products
--    in active catalogs in active shops
-- -------------------------------------------------------
DROP POLICY IF EXISTS "shop_products_public_read" ON public.shop_products;
CREATE POLICY "shop_products_public_read"
  ON public.shop_products FOR SELECT TO public
  USING (
    active = true
    AND product_status = 'active'::public.product_status
    AND EXISTS (
      SELECT 1 FROM public.shops s
      WHERE s.id = shop_id AND s.active = true
    )
    AND (
      catalog_id IS NULL
      OR EXISTS (
        SELECT 1 FROM public.shop_catalogs sc
        WHERE sc.id = catalog_id AND sc.active = true
      )
    )
  );

-- -------------------------------------------------------
-- 3. product_variants: public can only see active variants
--    whose parent product is active and in active catalog/shop
-- -------------------------------------------------------
DROP POLICY IF EXISTS "product_variants_public_read" ON public.product_variants;
CREATE POLICY "product_variants_public_read"
  ON public.product_variants FOR SELECT TO public
  USING (
    active = true
    AND EXISTS (
      SELECT 1 FROM public.shop_products sp
      JOIN public.shops s ON s.id = sp.shop_id
      WHERE sp.id = product_id
        AND sp.active = true
        AND sp.product_status = 'active'::public.product_status
        AND s.active = true
        AND (
          sp.catalog_id IS NULL
          OR EXISTS (
            SELECT 1 FROM public.shop_catalogs sc
            WHERE sc.id = sp.catalog_id AND sc.active = true
          )
        )
    )
  );

-- -------------------------------------------------------
-- 4. shops: public read (active only) — re-confirm
-- -------------------------------------------------------
DROP POLICY IF EXISTS "shops_public_read" ON public.shops;
CREATE POLICY "shops_public_read"
  ON public.shops FOR SELECT TO public
  USING (active = true);
