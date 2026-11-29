-- ============================================================
-- STEP 3 FIX: Re-seed demo product with correct type and status
-- Idempotent — safe to run multiple times
-- ============================================================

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

  -- Check if demo product already exists
  SELECT id INTO v_product_id
  FROM public.shop_products
  WHERE shop_id = v_shop_id
  AND slug = 'good-food-good-people-t-shirt'
  LIMIT 1;

  IF v_product_id IS NOT NULL THEN
    -- Update existing product to correct values
    UPDATE public.shop_products SET
      product_type = 't_shirt',
      product_status = 'draft',
      active = false,
      base_price = 899,
      selling_price = 699,
      price = 699,
      compare_at_price = 899,
      featured = true,
      catalog_id = v_catalog_id
    WHERE id = v_product_id;
    RAISE NOTICE 'Updated demo product to correct type/status: %', v_product_id;
  ELSE
    -- Insert fresh demo product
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
      't_shirt',
      699,
      699,
      899,
      899,
      'INR',
      'draft',
      false,
      true,
      1,
      1,
      '[]'::jsonb
    )
    RETURNING id INTO v_product_id;
    RAISE NOTICE 'Created demo product: %', v_product_id;
  END IF;

  -- Remove any existing variants for this product (to re-seed cleanly)
  DELETE FROM public.product_variants
  WHERE product_id = v_product_id
  AND sku IN ('SH-GFGP-BLK-S','SH-GFGP-BLK-M','SH-GFGP-BLK-L','SH-GFGP-BLK-XL','SH-GFGP-BLK-XXL');

  -- Insert variants (no price_override — all inherit product selling_price ₹699)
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
