-- ============================================================
-- STEP 2: SHOP CATALOG FOUNDATION
-- Creates shop_catalogs table and adds catalog_id to shop_products
-- ============================================================

-- 1. Create shop_catalogs table
CREATE TABLE IF NOT EXISTS public.shop_catalogs (
  id             UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  shop_id        UUID        NOT NULL REFERENCES public.shops(id) ON DELETE CASCADE,
  name           TEXT        NOT NULL,
  slug           TEXT        NOT NULL,
  description    TEXT,
  cover_image_url TEXT,
  active         BOOLEAN     NOT NULL DEFAULT false,
  display_order  INTEGER     NOT NULL DEFAULT 0,
  created_at     TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at     TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(shop_id, slug)
);

-- 2. Add catalog_id to shop_products (nullable, ON DELETE SET NULL)
ALTER TABLE public.shop_products
  ADD COLUMN IF NOT EXISTS catalog_id UUID REFERENCES public.shop_catalogs(id) ON DELETE SET NULL;

-- 3. Indexes
CREATE INDEX IF NOT EXISTS idx_shop_catalogs_shop_id ON public.shop_catalogs(shop_id);
CREATE INDEX IF NOT EXISTS idx_shop_catalogs_active ON public.shop_catalogs(shop_id, active);
CREATE INDEX IF NOT EXISTS idx_shop_products_catalog_id ON public.shop_products(catalog_id);

-- 4. updated_at trigger function (reuse pattern)
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS set_shop_catalogs_updated_at ON public.shop_catalogs;
CREATE TRIGGER set_shop_catalogs_updated_at
  BEFORE UPDATE ON public.shop_catalogs
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 5. Enable RLS
ALTER TABLE public.shop_catalogs ENABLE ROW LEVEL SECURITY;

-- 6. RLS Policies

-- Public: read active catalogs belonging to active shops only
DROP POLICY IF EXISTS "public_read_active_catalogs" ON public.shop_catalogs;
CREATE POLICY "public_read_active_catalogs"
  ON public.shop_catalogs
  FOR SELECT
  TO public
  USING (
    active = true
    AND EXISTS (
      SELECT 1 FROM public.shops s
      WHERE s.id = shop_id AND s.active = true
    )
  );

-- Admin: full access (create, update, read all)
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

-- 7. Seed demo data: Subhash Hotel shop + Good Food Good People catalog (draft)
DO $$
DECLARE
  v_shop_id UUID;
  v_catalog_id UUID;
BEGIN
  -- Insert Subhash Hotel if not already present
  INSERT INTO public.shops (
    id, name, slug, short_description, tagline, location, active, featured
  )
  VALUES (
    gen_random_uuid(),
    'Subhash Hotel',
    'subhash-hotel',
    'A legendary Alleppey institution since decades.',
    'Good Food. Good People.',
    'Alleppey, Kerala',
    true,
    false
  )
  ON CONFLICT (slug) DO NOTHING;

  -- Get the shop id
  SELECT id INTO v_shop_id FROM public.shops WHERE slug = 'subhash-hotel' LIMIT 1;

  IF v_shop_id IS NOT NULL THEN
    -- Insert catalog if not already present
    INSERT INTO public.shop_catalogs (
      id, shop_id, name, slug, description, active, display_order
    )
    VALUES (
      gen_random_uuid(),
      v_shop_id,
      'Good Food Good People',
      'good-food-good-people',
      'Merchandise inspired by the food, people and local character of Subhash Hotel, Alleppey.',
      false,
      1
    )
    ON CONFLICT (shop_id, slug) DO NOTHING;
  END IF;

EXCEPTION
  WHEN OTHERS THEN
    RAISE NOTICE 'Seed data insertion failed: %', SQLERRM;
END $$;
