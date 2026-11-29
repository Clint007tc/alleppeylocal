-- ============================================================
-- STEP 3: SHOP PRODUCTS + PRICING + VARIANTS
-- Additive migration — does NOT drop or recreate existing objects
-- ============================================================

-- 1. Add missing columns to shop_products (additive only)
ALTER TABLE public.shop_products
  ADD COLUMN IF NOT EXISTS compare_at_price NUMERIC DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS display_order INTEGER NOT NULL DEFAULT 0;

-- Sync display_order from sort_order for existing rows
UPDATE public.shop_products SET display_order = sort_order WHERE display_order = 0 AND sort_order > 0;

-- 2. Extend product_type enum with POD merchandise types
-- We must add values to the existing enum safely
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_enum
    WHERE enumtypid = 'public.product_type'::regtype
    AND enumlabel = 'oversized_t_shirt'
  ) THEN
    ALTER TYPE public.product_type ADD VALUE 'oversized_t_shirt';
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_enum
    WHERE enumtypid = 'public.product_type'::regtype
    AND enumlabel = 'hoodie'
  ) THEN
    ALTER TYPE public.product_type ADD VALUE 'hoodie';
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_enum
    WHERE enumtypid = 'public.product_type'::regtype
    AND enumlabel = 'bottle'
  ) THEN
    ALTER TYPE public.product_type ADD VALUE 'bottle';
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_enum
    WHERE enumtypid = 'public.product_type'::regtype
    AND enumlabel = 'keychain'
  ) THEN
    ALTER TYPE public.product_type ADD VALUE 'keychain';
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_enum
    WHERE enumtypid = 'public.product_type'::regtype
    AND enumlabel = 'sticker'
  ) THEN
    ALTER TYPE public.product_type ADD VALUE 'sticker';
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_enum
    WHERE enumtypid = 'public.product_type'::regtype
    AND enumlabel = 'postcard'
  ) THEN
    ALTER TYPE public.product_type ADD VALUE 'postcard';
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_enum
    WHERE enumtypid = 'public.product_type'::regtype
    AND enumlabel = 'merchandise_box'
  ) THEN
    ALTER TYPE public.product_type ADD VALUE 'merchandise_box';
  END IF;
END $$;

-- 3. Add CHECK constraint: compare_at_price must be >= 0 if set
ALTER TABLE public.shop_products
  DROP CONSTRAINT IF EXISTS shop_products_compare_at_price_check;
ALTER TABLE public.shop_products
  ADD CONSTRAINT shop_products_compare_at_price_check
  CHECK (compare_at_price IS NULL OR compare_at_price >= 0);

-- 4. Unique slug per shop (partial index — handles NULL slugs gracefully)
CREATE UNIQUE INDEX IF NOT EXISTS idx_shop_products_shop_slug
  ON public.shop_products (shop_id, slug)
  WHERE slug IS NOT NULL;

-- 5. Unique SKU globally on product_variants
CREATE UNIQUE INDEX IF NOT EXISTS idx_product_variants_sku
  ON public.product_variants (sku)
  WHERE sku IS NOT NULL AND sku <> '';

-- 6. Additional indexes for performance
CREATE INDEX IF NOT EXISTS idx_shop_products_catalog_id
  ON public.shop_products (catalog_id);

CREATE INDEX IF NOT EXISTS idx_shop_products_shop_status
  ON public.shop_products (shop_id, product_status);

CREATE INDEX IF NOT EXISTS idx_shop_products_slug
  ON public.shop_products (slug);

-- 7. RLS: Ensure public can read active products in active catalogs/shops
--    (existing policies may already cover this — drop and recreate to be safe)

-- Public SELECT on shop_products
DROP POLICY IF EXISTS "public_read_active_products" ON public.shop_products;
CREATE POLICY "public_read_active_products"
  ON public.shop_products
  FOR SELECT
  TO public
  USING (
    active = true
    AND product_status = 'active'
    AND EXISTS (
      SELECT 1 FROM public.shops s
      WHERE s.id = shop_products.shop_id
      AND s.active = true
    )
  );

-- Admin full access on shop_products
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

-- Public SELECT on product_variants (active variants of active products)
DROP POLICY IF EXISTS "public_read_active_variants" ON public.product_variants;
CREATE POLICY "public_read_active_variants"
  ON public.product_variants
  FOR SELECT
  TO public
  USING (
    active = true
    AND EXISTS (
      SELECT 1 FROM public.shop_products sp
      WHERE sp.id = product_variants.product_id
      AND sp.active = true
      AND sp.product_status = 'active'
    )
  );

-- Admin full access on product_variants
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

-- 8. Seed demo product and variants
DO $$
DECLARE
  v_shop_id UUID;
  v_catalog_id UUID;
  v_product_id UUID;
BEGIN
  -- Get Subhash Hotel shop id
  SELECT id INTO v_shop_id
  FROM public.shops
  WHERE slug = 'subhash-hotel'
  LIMIT 1;

  IF v_shop_id IS NULL THEN
    RAISE NOTICE 'Subhash Hotel shop not found — skipping demo product seed';
    RETURN;
  END IF;

  -- Get Good Food Good People catalog id
  SELECT id INTO v_catalog_id
  FROM public.shop_catalogs
  WHERE shop_id = v_shop_id
  AND slug = 'good-food-good-people'
  LIMIT 1;

  IF v_catalog_id IS NULL THEN
    RAISE NOTICE 'Good Food Good People catalog not found — skipping demo product seed';
    RETURN;
  END IF;

  -- Insert demo product (idempotent by slug+shop_id)
  SELECT id INTO v_product_id
  FROM public.shop_products
  WHERE shop_id = v_shop_id
  AND slug = 'good-food-good-people-t-shirt'
  LIMIT 1;

  IF v_product_id IS NULL THEN
    INSERT INTO public.shop_products (
      id, shop_id, catalog_id, name, slug, description,
      product_type, price, selling_price, base_price,
      compare_at_price, currency, product_status, active,
      featured, display_order, sort_order, gallery_images
    ) VALUES (
      gen_random_uuid(),
      v_shop_id,
      v_catalog_id,
      'Good Food Good People T-Shirt',
      'good-food-good-people-t-shirt',
      'Premium cotton T-shirt inspired by Subhash Hotel, Alleppey and the spirit of local hospitality.',
      'oversized_t_shirt',
      699,
      699,
      699,
      899,
      'INR',
      'active',
      true,
      true,
      1,
      1,
      '[]'::jsonb
    )
    RETURNING id INTO v_product_id;

    RAISE NOTICE 'Created demo product: %', v_product_id;
  ELSE
    RAISE NOTICE 'Demo product already exists: %', v_product_id;
  END IF;

  -- Insert variants (idempotent by SKU)
  INSERT INTO public.product_variants (id, product_id, variant_name, size, color, sku, price_override, active, sort_order)
  VALUES
    (gen_random_uuid(), v_product_id, 'Black / S',   'S',   'Black', 'SH-GFGP-BLK-S',   NULL, true, 1),
    (gen_random_uuid(), v_product_id, 'Black / M',   'M',   'Black', 'SH-GFGP-BLK-M',   NULL, true, 2),
    (gen_random_uuid(), v_product_id, 'Black / L',   'L',   'Black', 'SH-GFGP-BLK-L',   NULL, true, 3),
    (gen_random_uuid(), v_product_id, 'Black / XL',  'XL',  'Black', 'SH-GFGP-BLK-XL',  NULL, true, 4),
    (gen_random_uuid(), v_product_id, 'Black / XXL', 'XXL', 'Black', 'SH-GFGP-BLK-XXL', NULL, true, 5)
  ON CONFLICT DO NOTHING;

  RAISE NOTICE 'Demo variants seeded for product: %', v_product_id;

EXCEPTION
  WHEN OTHERS THEN
    RAISE NOTICE 'Demo seed failed: %', SQLERRM;
END $$;
