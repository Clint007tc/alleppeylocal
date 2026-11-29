-- ============================================================
-- HIDDEN ROAD TOURS — LOCAL SHOP MARKETPLACE
-- Print-on-demand, Cash on Delivery
-- ============================================================

-- 1. ENUM TYPES
DROP TYPE IF EXISTS public.shop_order_status CASCADE;
CREATE TYPE public.shop_order_status AS ENUM (
  'pending',
  'confirmed',
  'processing',
  'shipped',
  'delivered',
  'cancelled'
);

DROP TYPE IF EXISTS public.product_category CASCADE;
CREATE TYPE public.product_category AS ENUM (
  'textiles',
  'spices',
  'handicrafts',
  'coir',
  'pottery',
  'food',
  'art',
  'other'
);

-- 2. SHOPS TABLE
CREATE TABLE IF NOT EXISTS public.shops (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  tagline TEXT,
  story TEXT,
  heritage TEXT,
  location TEXT,
  founded_year INTEGER,
  owner_name TEXT,
  owner_story TEXT,
  image_url TEXT,
  cover_image_url TEXT,
  active BOOLEAN NOT NULL DEFAULT true,
  featured BOOLEAN NOT NULL DEFAULT false,
  linked_experience_slug TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 3. PRODUCTS TABLE
CREATE TABLE IF NOT EXISTS public.shop_products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  shop_id UUID NOT NULL REFERENCES public.shops(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  heritage_note TEXT,
  price NUMERIC NOT NULL CHECK (price >= 0),
  currency TEXT NOT NULL DEFAULT 'INR',
  category public.product_category NOT NULL DEFAULT 'other'::public.product_category,
  image_url TEXT,
  stock_available BOOLEAN NOT NULL DEFAULT true,
  active BOOLEAN NOT NULL DEFAULT true,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 4. SHOP ORDERS TABLE (COD only)
CREATE TABLE IF NOT EXISTS public.shop_orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_reference TEXT NOT NULL UNIQUE,
  customer_name TEXT NOT NULL,
  customer_email TEXT NOT NULL,
  customer_phone TEXT NOT NULL,
  delivery_address TEXT NOT NULL,
  delivery_city TEXT NOT NULL,
  delivery_state TEXT NOT NULL DEFAULT 'Kerala',
  delivery_pincode TEXT NOT NULL,
  delivery_notes TEXT,
  status public.shop_order_status NOT NULL DEFAULT 'pending'::public.shop_order_status,
  total_amount NUMERIC NOT NULL CHECK (total_amount >= 0),
  currency TEXT NOT NULL DEFAULT 'INR',
  payment_method TEXT NOT NULL DEFAULT 'cod',
  admin_notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 5. ORDER ITEMS TABLE
CREATE TABLE IF NOT EXISTS public.shop_order_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID NOT NULL REFERENCES public.shop_orders(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES public.shop_products(id) ON DELETE RESTRICT,
  shop_id UUID NOT NULL REFERENCES public.shops(id) ON DELETE RESTRICT,
  product_name TEXT NOT NULL,
  product_price NUMERIC NOT NULL,
  quantity INTEGER NOT NULL DEFAULT 1 CHECK (quantity > 0),
  subtotal NUMERIC NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 6. INDEXES
CREATE INDEX IF NOT EXISTS idx_shops_slug ON public.shops(slug);
CREATE INDEX IF NOT EXISTS idx_shops_active ON public.shops(active);
CREATE INDEX IF NOT EXISTS idx_shops_featured ON public.shops(featured);
CREATE INDEX IF NOT EXISTS idx_shop_products_shop_id ON public.shop_products(shop_id);
CREATE INDEX IF NOT EXISTS idx_shop_products_active ON public.shop_products(active);
CREATE INDEX IF NOT EXISTS idx_shop_orders_reference ON public.shop_orders(order_reference);
CREATE INDEX IF NOT EXISTS idx_shop_orders_email ON public.shop_orders(customer_email);
CREATE INDEX IF NOT EXISTS idx_shop_orders_status ON public.shop_orders(status);
CREATE INDEX IF NOT EXISTS idx_shop_order_items_order_id ON public.shop_order_items(order_id);

-- 7. UPDATED_AT TRIGGER FUNCTION
CREATE OR REPLACE FUNCTION public.update_shop_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS shops_updated_at ON public.shops;
CREATE TRIGGER shops_updated_at
  BEFORE UPDATE ON public.shops
  FOR EACH ROW EXECUTE FUNCTION public.update_shop_updated_at();

DROP TRIGGER IF EXISTS shop_products_updated_at ON public.shop_products;
CREATE TRIGGER shop_products_updated_at
  BEFORE UPDATE ON public.shop_products
  FOR EACH ROW EXECUTE FUNCTION public.update_shop_updated_at();

DROP TRIGGER IF EXISTS shop_orders_updated_at ON public.shop_orders;
CREATE TRIGGER shop_orders_updated_at
  BEFORE UPDATE ON public.shop_orders
  FOR EACH ROW EXECUTE FUNCTION public.update_shop_updated_at();

-- 8. ORDER REFERENCE GENERATOR
CREATE OR REPLACE FUNCTION public.generate_shop_order_reference()
RETURNS TEXT
LANGUAGE plpgsql
AS $$
DECLARE
  ref TEXT;
  exists_check BOOLEAN;
BEGIN
  LOOP
    ref := 'HRT-' || TO_CHAR(now(), 'YYMM') || '-' || UPPER(SUBSTRING(gen_random_uuid()::TEXT FROM 1 FOR 6));
    SELECT EXISTS(SELECT 1 FROM public.shop_orders WHERE order_reference = ref) INTO exists_check;
    EXIT WHEN NOT exists_check;
  END LOOP;
  RETURN ref;
END;
$$;

-- 9. ENABLE RLS
ALTER TABLE public.shops ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.shop_products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.shop_orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.shop_order_items ENABLE ROW LEVEL SECURITY;

-- 10. RLS POLICIES

-- Shops: public read, admin write
DROP POLICY IF EXISTS "shops_public_read" ON public.shops;
CREATE POLICY "shops_public_read"
  ON public.shops FOR SELECT TO public USING (active = true);

DROP POLICY IF EXISTS "shops_admin_all" ON public.shops;
CREATE POLICY "shops_admin_all"
  ON public.shops FOR ALL TO authenticated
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

-- Products: public read active products, admin write
DROP POLICY IF EXISTS "shop_products_public_read" ON public.shop_products;
CREATE POLICY "shop_products_public_read"
  ON public.shop_products FOR SELECT TO public USING (active = true);

DROP POLICY IF EXISTS "shop_products_admin_all" ON public.shop_products;
CREATE POLICY "shop_products_admin_all"
  ON public.shop_products FOR ALL TO authenticated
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

-- Orders: anyone can insert (place order), admin can read/update all
DROP POLICY IF EXISTS "shop_orders_public_insert" ON public.shop_orders;
CREATE POLICY "shop_orders_public_insert"
  ON public.shop_orders FOR INSERT TO public
  WITH CHECK (true);

DROP POLICY IF EXISTS "shop_orders_admin_all" ON public.shop_orders;
CREATE POLICY "shop_orders_admin_all"
  ON public.shop_orders FOR ALL TO authenticated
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

-- Order items: anyone can insert, admin can read all
DROP POLICY IF EXISTS "shop_order_items_public_insert" ON public.shop_order_items;
CREATE POLICY "shop_order_items_public_insert"
  ON public.shop_order_items FOR INSERT TO public
  WITH CHECK (true);

DROP POLICY IF EXISTS "shop_order_items_admin_all" ON public.shop_order_items;
CREATE POLICY "shop_order_items_admin_all"
  ON public.shop_order_items FOR ALL TO authenticated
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

-- 11. SEED DATA — Local Alleppey partner shops
DO $$
DECLARE
  shop1_id UUID := gen_random_uuid();
  shop2_id UUID := gen_random_uuid();
  shop3_id UUID := gen_random_uuid();
BEGIN
  INSERT INTO public.shops (id, name, slug, tagline, story, heritage, location, founded_year, owner_name, owner_story, active, featured, linked_experience_slug)
  VALUES
    (
      shop1_id,
      'Kuttanad Coir Works',
      'kuttanad-coir-works',
      'Handwoven from the backwaters',
      'Three generations of the Varghese family have been weaving coir products from coconut husks harvested along the Kuttanad backwaters. Every mat, basket and rope tells the story of a family that has lived alongside the water for over 80 years.',
      'Coir weaving is one of Kerala''s oldest cottage industries. The Kuttanad region, known as the Rice Bowl of Kerala, has been producing coir goods since the 19th century. The Varghese family learned the craft from their grandparents who supplied coir rope to the country boat builders of Alleppey.',
      'Kuttanad, Alappuzha',
      1942,
      'Thomas Varghese',
      'Thomas learned to weave at age 8, sitting beside his grandfather on the banks of the Pampa river. Today he runs the workshop with his daughter Anu, who has introduced new designs while keeping the traditional techniques alive.',
      true,
      true,
      'morning'
    ),
    (
      shop2_id,
      'Alleppey Spice Garden',
      'alleppey-spice-garden',
      'Spices grown where the backwaters meet the land',
      'The Nair family has been cultivating and trading spices from their garden plot on the edge of the backwaters for four generations. Their black pepper, cardamom and turmeric are grown without chemicals and sun-dried on traditional mats.',
      'Kerala has been the spice capital of the world for over 2,000 years. Arab, Chinese and European traders came to Alleppey specifically for its pepper and cardamom. The Nair family''s garden sits on land that has been cultivating spices since the time of the Portuguese spice trade.',
      'Muhamma, Alappuzha',
      1965,
      'Rajan Nair',
      'Rajan inherited the garden from his father and has spent 40 years perfecting the art of slow-drying spices to preserve their essential oils. He is one of the last growers in the region who still uses traditional stone grinding methods.',
      true,
      true,
      'morning'
    ),
    (
      shop3_id,
      'Punnamada Pottery',
      'punnamada-pottery',
      'Clay shaped by the hands of Alleppey',
      'Located on the banks of Punnamada Lake — home of the famous Nehru Trophy Boat Race — this pottery workshop has been producing traditional Kerala clay vessels for over 60 years. The Pillai family uses clay sourced directly from the lake bed.',
      'Pottery in Kerala dates back to the Megalithic period. The distinctive red clay of the Kuttanad region produces vessels with a unique mineral quality. Traditional Kerala pottery includes the chatty (cooking pot), the bharani (storage jar) and the kindi (water vessel) — each with a specific ceremonial and domestic purpose.',
      'Punnamada, Alappuzha',
      1958,
      'Krishnan Pillai',
      'Krishnan is the third generation of his family to work the wheel. He trained under his father and grandfather, and now teaches the craft to young people from the village. His daughter Meera has introduced a line of decorative pieces that blend traditional forms with contemporary glazing.',
      true,
      false,
      'evening'
    )
  ON CONFLICT (slug) DO NOTHING;

  -- Products for Kuttanad Coir Works
  INSERT INTO public.shop_products (shop_id, name, description, heritage_note, price, currency, category, stock_available, sort_order)
  VALUES
    (shop1_id, 'Handwoven Coir Door Mat', 'Traditional coir door mat hand-woven using coconut husk fibres. Natural, durable and biodegradable. Size: 60cm x 40cm.', 'Woven using the same technique Thomas''s grandfather used to make mats for the boat builders of Alleppey harbour.', 850, 'INR', 'coir'::public.product_category, true, 1),
    (shop1_id, 'Coir Rope Basket (Small)', 'Hand-twisted coir rope basket, ideal for storage or as a planter. Natural finish. Diameter: 25cm.', 'The rope-twisting technique used here is unique to the Kuttanad region and has been passed down through the Varghese family for three generations.', 650, 'INR', 'coir'::public.product_category, true, 2),
    (shop1_id, 'Coir Table Runner', 'Natural coir table runner with traditional Kerala border pattern. Length: 150cm x 30cm.', 'The border pattern is based on a traditional Kerala kolam (floor art) design that the family has been using for over 50 years.', 1200, 'INR', 'coir'::public.product_category, true, 3),
    (shop1_id, 'Coir Wall Hanging', 'Decorative coir wall hanging with natural dye accents. Handmade by Anu Varghese. Size: 40cm x 60cm.', 'Anu introduced natural dye techniques using turmeric and indigo to add colour to the traditional coir weave.', 1800, 'INR', 'coir'::public.product_category, true, 4)
  ON CONFLICT (id) DO NOTHING;

  -- Products for Alleppey Spice Garden
  INSERT INTO public.shop_products (shop_id, name, description, heritage_note, price, currency, category, stock_available, sort_order)
  VALUES
    (shop2_id, 'Malabar Black Pepper (100g)', 'Sun-dried Malabar black pepper, hand-sorted and stone-ground. The pepper that brought the world to Kerala.', 'This pepper is grown from the same vine variety that Arab traders prized in the 10th century. Rajan''s family has maintained the same cultivar for four generations.', 320, 'INR', 'spices'::public.product_category, true, 1),
    (shop2_id, 'Kerala Cardamom (50g)', 'Green cardamom from the Western Ghats foothills, dried slowly to preserve the essential oils. Intensely aromatic.', 'Cardamom from this region was traded along the ancient spice route to Egypt and Rome. The Nair family''s cardamom is still dried using traditional bamboo trays.', 480, 'INR', 'spices'::public.product_category, true, 2),
    (shop2_id, 'Alleppey Turmeric Powder (200g)', 'High-curcumin turmeric from the Alleppey region, known for its deep golden colour and medicinal properties.', 'Alleppey turmeric has a protected geographical indication (GI) status in India. The Nair family''s turmeric is stone-ground, not machine-milled.', 280, 'INR', 'spices'::public.product_category, true, 3),
    (shop2_id, 'Spice Gift Box (4 varieties)', 'A curated gift box with black pepper, cardamom, turmeric and dried ginger. Packaged in traditional Kerala cloth.', 'The cloth wrapping is sourced from a neighbouring weaver in Cherthala, continuing the tradition of local artisans supporting each other.', 1400, 'INR', 'spices'::public.product_category, true, 4)
  ON CONFLICT (id) DO NOTHING;

  -- Products for Punnamada Pottery
  INSERT INTO public.shop_products (shop_id, name, description, heritage_note, price, currency, category, stock_available, sort_order)
  VALUES
    (shop3_id, 'Traditional Kerala Chatty (Cooking Pot)', 'Hand-thrown clay cooking pot using Punnamada lake clay. Ideal for slow-cooking Kerala curries. Capacity: 1.5 litres.', 'The chatty is the soul of Kerala cooking. Food cooked in clay retains minerals and develops a depth of flavour that no metal vessel can replicate.', 750, 'INR', 'pottery'::public.product_category, true, 1),
    (shop3_id, 'Kindi Water Vessel', 'Traditional Kerala kindi — a spouted water vessel used in ceremonies and daily life. Hand-thrown and naturally fired.', 'The kindi appears in Kerala temple rituals dating back over 1,000 years. Krishnan''s kindi follows the exact proportions specified in ancient Kerala craft texts.', 1100, 'INR', 'pottery'::public.product_category, true, 2),
    (shop3_id, 'Decorative Bharani Jar (Small)', 'Decorative storage jar with traditional Kerala motifs, glazed by Meera Pillai using natural mineral glazes. Height: 20cm.', 'The bharani was traditionally used to store pickles and fermented foods. Meera''s contemporary glazing technique uses the same iron-rich clay but adds a modern aesthetic.', 1600, 'INR', 'pottery'::public.product_category, true, 3)
  ON CONFLICT (id) DO NOTHING;

EXCEPTION
  WHEN OTHERS THEN
    RAISE NOTICE 'Shop seed data insertion failed: %', SQLERRM;
END $$;
