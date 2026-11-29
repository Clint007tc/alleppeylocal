-- ============================================================
-- HIDDEN ROAD TOURS — PRINT-ON-DEMAND MERCHANDISE REBUILD
-- Extends existing shop schema with POD-specific features
-- ============================================================

-- 1. DROP OLD ENUMS AND RECREATE WITH POD STATUSES

-- Extend shop_order_status to include POD workflow states
DROP TYPE IF EXISTS public.pod_order_status CASCADE;
CREATE TYPE public.pod_order_status AS ENUM (
  'placed',
  'confirmed',
  'printing',
  'packed',
  'shipped',
  'delivered',
  'cancelled',
  'returned'
);

DROP TYPE IF EXISTS public.product_status CASCADE;
CREATE TYPE public.product_status AS ENUM (
  'draft',
  'active',
  'inactive'
);

DROP TYPE IF EXISTS public.product_type CASCADE;
CREATE TYPE public.product_type AS ENUM (
  't_shirt',
  'tote_bag',
  'poster',
  'mug',
  'cap',
  'other'
);

-- 2. EXTEND SHOPS TABLE
ALTER TABLE public.shops
  ADD COLUMN IF NOT EXISTS short_description TEXT,
  ADD COLUMN IF NOT EXISTS story_attribution TEXT,
  ADD COLUMN IF NOT EXISTS photos JSONB DEFAULT '[]'::jsonb;

-- 3. EXTEND SHOP_PRODUCTS TABLE (add POD-specific fields)
ALTER TABLE public.shop_products
  ADD COLUMN IF NOT EXISTS slug TEXT,
  ADD COLUMN IF NOT EXISTS story_context TEXT,
  ADD COLUMN IF NOT EXISTS base_price NUMERIC DEFAULT 0,
  ADD COLUMN IF NOT EXISTS selling_price NUMERIC DEFAULT 0,
  ADD COLUMN IF NOT EXISTS sku TEXT,
  ADD COLUMN IF NOT EXISTS product_status public.product_status DEFAULT 'draft'::public.product_status,
  ADD COLUMN IF NOT EXISTS product_type public.product_type DEFAULT 'other'::public.product_type,
  ADD COLUMN IF NOT EXISTS featured BOOLEAN DEFAULT false,
  ADD COLUMN IF NOT EXISTS mockup_url TEXT,
  ADD COLUMN IF NOT EXISTS design_front_url TEXT,
  ADD COLUMN IF NOT EXISTS design_back_url TEXT,
  ADD COLUMN IF NOT EXISTS gallery_images JSONB DEFAULT '[]'::jsonb;

-- Create unique index for product slug within shop (idempotent)
CREATE UNIQUE INDEX IF NOT EXISTS idx_shop_products_shop_slug
  ON public.shop_products(shop_id, slug)
  WHERE slug IS NOT NULL;

-- 4. PRODUCT VARIANTS TABLE
CREATE TABLE IF NOT EXISTS public.product_variants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID NOT NULL REFERENCES public.shop_products(id) ON DELETE CASCADE,
  variant_name TEXT NOT NULL,
  size TEXT,
  color TEXT,
  sku TEXT,
  price_override NUMERIC,
  active BOOLEAN NOT NULL DEFAULT true,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_product_variants_product_id ON public.product_variants(product_id);
CREATE INDEX IF NOT EXISTS idx_product_variants_active ON public.product_variants(active);

-- 5. SHOP QR CODES TABLE
CREATE TABLE IF NOT EXISTS public.shop_qr_codes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  shop_id UUID NOT NULL REFERENCES public.shops(id) ON DELETE CASCADE,
  token TEXT NOT NULL UNIQUE,
  destination_url TEXT NOT NULL,
  active BOOLEAN NOT NULL DEFAULT true,
  scan_count INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  revoked_at TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_shop_qr_codes_shop_id ON public.shop_qr_codes(shop_id);
CREATE INDEX IF NOT EXISTS idx_shop_qr_codes_token ON public.shop_qr_codes(token);
CREATE INDEX IF NOT EXISTS idx_shop_qr_codes_active ON public.shop_qr_codes(active);

-- 6. EXTEND SHOP_ORDERS TABLE (add POD status and payment_status)
ALTER TABLE public.shop_orders
  ADD COLUMN IF NOT EXISTS pod_status public.pod_order_status DEFAULT 'placed'::public.pod_order_status,
  ADD COLUMN IF NOT EXISTS payment_status TEXT DEFAULT 'pending_cod',
  ADD COLUMN IF NOT EXISTS shipping_charge NUMERIC DEFAULT 0,
  ADD COLUMN IF NOT EXISTS subtotal NUMERIC DEFAULT 0;

-- 7. EXTEND SHOP_ORDER_ITEMS TABLE (add variant snapshot)
ALTER TABLE public.shop_order_items
  ADD COLUMN IF NOT EXISTS variant_id UUID,
  ADD COLUMN IF NOT EXISTS variant_snapshot JSONB DEFAULT '{}'::jsonb,
  ADD COLUMN IF NOT EXISTS line_total NUMERIC DEFAULT 0;

-- 8. ORDER EVENTS TABLE (audit log for order status changes)
CREATE TABLE IF NOT EXISTS public.shop_order_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID NOT NULL REFERENCES public.shop_orders(id) ON DELETE CASCADE,
  event_type TEXT NOT NULL,
  from_status TEXT,
  to_status TEXT,
  notes TEXT,
  created_by TEXT DEFAULT 'admin',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_shop_order_events_order_id ON public.shop_order_events(order_id);

-- 9. TRIGGERS FOR UPDATED_AT

DROP TRIGGER IF EXISTS product_variants_updated_at ON public.product_variants;
CREATE TRIGGER product_variants_updated_at
  BEFORE UPDATE ON public.product_variants
  FOR EACH ROW EXECUTE FUNCTION public.update_shop_updated_at();

-- 10. ENABLE RLS ON NEW TABLES
ALTER TABLE public.product_variants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.shop_qr_codes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.shop_order_events ENABLE ROW LEVEL SECURITY;

-- 11. RLS POLICIES FOR NEW TABLES

-- Product variants: public read active, admin write
DROP POLICY IF EXISTS "product_variants_public_read" ON public.product_variants;
CREATE POLICY "product_variants_public_read"
  ON public.product_variants FOR SELECT TO public USING (active = true);

DROP POLICY IF EXISTS "product_variants_admin_all" ON public.product_variants;
CREATE POLICY "product_variants_admin_all"
  ON public.product_variants FOR ALL TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM auth.users au
      WHERE au.id = auth.uid()
      AND (au.raw_user_meta_data->>'role' = 'admin' OR au.raw_app_meta_data->>'role' = 'admin')
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM auth.users au
      WHERE au.id = auth.uid()
      AND (au.raw_user_meta_data->>'role' = 'admin' OR au.raw_app_meta_data->>'role' = 'admin')
    )
  );

-- QR codes: public read active, admin write
DROP POLICY IF EXISTS "shop_qr_codes_public_read" ON public.shop_qr_codes;
CREATE POLICY "shop_qr_codes_public_read"
  ON public.shop_qr_codes FOR SELECT TO public USING (active = true);

DROP POLICY IF EXISTS "shop_qr_codes_admin_all" ON public.shop_qr_codes;
CREATE POLICY "shop_qr_codes_admin_all"
  ON public.shop_qr_codes FOR ALL TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM auth.users au
      WHERE au.id = auth.uid()
      AND (au.raw_user_meta_data->>'role' = 'admin' OR au.raw_app_meta_data->>'role' = 'admin')
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM auth.users au
      WHERE au.id = auth.uid()
      AND (au.raw_user_meta_data->>'role' = 'admin' OR au.raw_app_meta_data->>'role' = 'admin')
    )
  );

-- Order events: public insert (for order placement), admin read all
DROP POLICY IF EXISTS "shop_order_events_public_insert" ON public.shop_order_events;
CREATE POLICY "shop_order_events_public_insert"
  ON public.shop_order_events FOR INSERT TO public
  WITH CHECK (true);

DROP POLICY IF EXISTS "shop_order_events_admin_all" ON public.shop_order_events;
CREATE POLICY "shop_order_events_admin_all"
  ON public.shop_order_events FOR ALL TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM auth.users au
      WHERE au.id = auth.uid()
      AND (au.raw_user_meta_data->>'role' = 'admin' OR au.raw_app_meta_data->>'role' = 'admin')
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM auth.users au
      WHERE au.id = auth.uid()
      AND (au.raw_user_meta_data->>'role' = 'admin' OR au.raw_app_meta_data->>'role' = 'admin')
    )
  );

-- 12. DELETE EXISTING MOCK DATA (shops/products seeded in previous migration)
-- Per spec: no mock data. Remove seeded shops/products if any exist.
-- We do NOT delete real orders. Only remove auto-seeded demo shops.
-- Admin will create real shops from the admin panel.
DELETE FROM public.shop_order_items WHERE order_id IN (
  SELECT id FROM public.shop_orders WHERE customer_name IN ('Demo Customer', 'Test Customer')
);
DELETE FROM public.shop_orders WHERE customer_name IN ('Demo Customer', 'Test Customer');
DELETE FROM public.shop_products WHERE shop_id IN (
  SELECT id FROM public.shops WHERE slug IN ('kuttanad-coir-works', 'alleppey-spice-garden', 'punnamada-pottery')
);
DELETE FROM public.shops WHERE slug IN ('kuttanad-coir-works', 'alleppey-spice-garden', 'punnamada-pottery');
