-- ============================================================
-- STEP 4A: RLS CLEANUP — CONSOLIDATE DUPLICATE POLICIES
-- Drops all duplicate/weaker public SELECT policies on:
--   shop_catalogs, shop_products, product_variants
-- Replaces each with ONE canonical public SELECT policy
-- enforcing the full parent chain:
--   variant → product → catalog → shop (all active)
--   catalog_id IS NOT NULL enforced on products/variants
--   cross-shop protection via catalog.shop_id = product.shop_id
-- Also consolidates duplicate admin policies.
-- NO table structure changes. NO data changes.
-- ============================================================

-- ============================================================
-- SECTION 1: shop_catalogs
-- ============================================================
-- Existing duplicate public policies to remove:
--   1. "public_read_active_catalogs"  (from 20261002250000_shop_catalogs.sql)
--   2. "shop_catalogs_public_read"    (from 20261002280000_step4_storefront_rls.sql)
-- Both are logically equivalent — consolidate into ONE.

DROP POLICY IF EXISTS "public_read_active_catalogs" ON public.shop_catalogs;
DROP POLICY IF EXISTS "shop_catalogs_public_read" ON public.shop_catalogs;

-- Final canonical public SELECT policy for shop_catalogs:
-- catalog.active = true AND parent shop.active = true
CREATE POLICY "shop_catalogs_public_read"
  ON public.shop_catalogs
  FOR SELECT
  TO public
  USING (
    active = true
    AND EXISTS (
      SELECT 1 FROM public.shops s
      WHERE s.id = shop_catalogs.shop_id
        AND s.active = true
    )
  );

-- ============================================================
-- SECTION 2: shop_products
-- ============================================================
-- Existing public policies to remove (all weaker or duplicate):
--   1. "shop_products_public_read"    (from 20261002220000 — only active = true)
--   2. "public_read_active_products"  (from 20261002260000 — no catalog check)
--   3. "shop_products_public_read"    (from 20261002280000 — allows catalog_id IS NULL)
-- All three dropped; replaced with ONE strict policy.

DROP POLICY IF EXISTS "shop_products_public_read" ON public.shop_products;
DROP POLICY IF EXISTS "public_read_active_products" ON public.shop_products;

-- Final canonical public SELECT policy for shop_products:
-- product.active = true
-- AND product.product_status = 'active'
-- AND product.catalog_id IS NOT NULL
-- AND catalog.active = true
-- AND catalog.shop_id = product.shop_id  (cross-shop protection)
-- AND shop.active = true
CREATE POLICY "shop_products_public_read"
  ON public.shop_products
  FOR SELECT
  TO public
  USING (
    active = true
    AND product_status = 'active'::public.product_status
    AND catalog_id IS NOT NULL
    AND EXISTS (
      SELECT 1
      FROM public.shop_catalogs c
      JOIN public.shops s ON s.id = c.shop_id
      WHERE c.id = shop_products.catalog_id
        AND c.shop_id = shop_products.shop_id
        AND c.active = true
        AND s.active = true
    )
  );

-- ============================================================
-- SECTION 3: product_variants
-- ============================================================
-- Existing public policies to remove (all weaker or duplicate):
--   1. "product_variants_public_read" (from 20261002230000 — only active = true)
--   2. "public_read_active_variants"  (from 20261002260000 — no catalog/shop check)
--   3. "product_variants_public_read" (from 20261002280000 — allows catalog_id IS NULL)
-- All three dropped; replaced with ONE strict policy.

DROP POLICY IF EXISTS "product_variants_public_read" ON public.product_variants;
DROP POLICY IF EXISTS "public_read_active_variants" ON public.product_variants;

-- Final canonical public SELECT policy for product_variants:
-- variant.active = true
-- AND parent product.active = true
-- AND parent product.product_status = 'active'
-- AND parent product.catalog_id IS NOT NULL
-- AND parent catalog.active = true
-- AND parent catalog.shop_id = parent product.shop_id  (cross-shop protection)
-- AND parent shop.active = true
CREATE POLICY "product_variants_public_read"
  ON public.product_variants
  FOR SELECT
  TO public
  USING (
    active = true
    AND EXISTS (
      SELECT 1
      FROM public.shop_products p
      JOIN public.shop_catalogs c ON c.id = p.catalog_id
      JOIN public.shops s ON s.id = p.shop_id
      WHERE p.id = product_variants.product_id
        AND p.active = true
        AND p.product_status = 'active'::public.product_status
        AND p.catalog_id IS NOT NULL
        AND c.id = p.catalog_id
        AND c.shop_id = p.shop_id
        AND c.active = true
        AND s.active = true
    )
  );

-- ============================================================
-- SECTION 4: Admin policy consolidation
-- ============================================================
-- shop_products has two semantically different admin policies:
--   1. "shop_products_admin_all"     (from 20261002220000 — uses auth.users EXISTS)
--   2. "admin_manage_shop_products"  (from 20261002260000 — uses auth.jwt app_metadata)
-- Both grant full admin access. Consolidate to ONE using the
-- existing Hidden Road admin mechanism (auth.jwt app_metadata).

DROP POLICY IF EXISTS "shop_products_admin_all" ON public.shop_products;
DROP POLICY IF EXISTS "admin_manage_shop_products" ON public.shop_products;

CREATE POLICY "admin_manage_shop_products"
  ON public.shop_products
  FOR ALL
  TO authenticated
  USING (
    (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
  )
  WITH CHECK (
    (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
  );

-- product_variants has two semantically different admin policies:
--   1. "product_variants_admin_all"     (from 20261002230000 — uses auth.users EXISTS)
--   2. "admin_manage_product_variants"  (from 20261002260000 — uses auth.jwt app_metadata)
-- Consolidate to ONE using auth.jwt app_metadata.

DROP POLICY IF EXISTS "product_variants_admin_all" ON public.product_variants;
DROP POLICY IF EXISTS "admin_manage_product_variants" ON public.product_variants;

CREATE POLICY "admin_manage_product_variants"
  ON public.product_variants
  FOR ALL
  TO authenticated
  USING (
    (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
  )
  WITH CHECK (
    (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
  );

-- shop_catalogs has two admin policies:
--   1. "admin_manage_catalogs"  (from 20261002250000 — uses auth.jwt app_metadata)
-- Only one admin policy exists for catalogs — no consolidation needed.
-- Confirm it is present (idempotent re-create to ensure correct form):
DROP POLICY IF EXISTS "admin_manage_catalogs" ON public.shop_catalogs;

CREATE POLICY "admin_manage_catalogs"
  ON public.shop_catalogs
  FOR ALL
  TO authenticated
  USING (
    (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
  )
  WITH CHECK (
    (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
  );

-- ============================================================
-- SECTION 5: Verify final policy state (informational)
-- ============================================================
-- After applying this migration, run the following query to confirm:
--
-- SELECT
--   schemaname,
--   tablename,
--   policyname,
--   permissive,
--   roles,
--   cmd,
--   qual,
--   with_check
-- FROM pg_policies
-- WHERE schemaname = 'public'
--   AND tablename IN (
--     'shop_catalogs',
--     'shop_products',
--     'product_variants'
--   )
-- ORDER BY tablename, policyname;
--
-- Expected result:
--   shop_catalogs    → 2 policies: admin_manage_catalogs, shop_catalogs_public_read
--   shop_products    → 2 policies: admin_manage_shop_products, shop_products_public_read
--   product_variants → 2 policies: admin_manage_product_variants, product_variants_public_read
--
-- Each table has exactly ONE public SELECT policy and ONE admin ALL policy.
-- No weaker duplicate public policies remain.
-- ============================================================
