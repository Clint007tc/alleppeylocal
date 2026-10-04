import React from 'react';
import { notFound } from 'next/navigation';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import ScrollAnimationInit from '@/app/components/ScrollAnimationInit';
import ShopStorefront from './components/ShopStorefront';
import { createPublicClient } from '@/lib/supabase/public';
import { createClient } from '@/lib/supabase/server';

interface Props {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ preview?: string }>;
}

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const supabase = createPublicClient();
  const { data: shop } = await supabase
    .from('shops')
    .select('name, short_description, tagline, story, location')
    .eq('slug', slug)
    .eq('active', true)
    .single();

  if (!shop) return { title: 'Shop Not Found' };

  const location = shop.location ?? 'Kerala';
  return {
    title: `${shop.name} ${location} | Local Story & Merchandise`,
    description: `Discover the story of ${shop.name} in ${location} and explore its locally inspired merchandise collection.`,
    openGraph: {
      title: `${shop.name} ${location} | Local Story & Merchandise`,
      description: shop.short_description ?? shop.tagline ?? `Discover ${shop.name} in ${location}.`,
    },
  };
}

export const dynamic = 'force-dynamic';

export default async function ShopStorefrontPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const { preview } = await searchParams;

  // Admin preview mode: allow viewing inactive shop/catalogs/products
  const isAdminPreview = preview === 'admin';

  // For admin preview, use the server client (reads auth cookies → admin session).
  // For public, use the anon-only public client (never inherits admin session).
  const supabase = isAdminPreview ? await createClient() : createPublicClient();

  // Fetch full shop record including all editable fields
  let shopQuery = supabase
    .from('shops')
    .select('id, name, slug, tagline, short_description, story, story_heading, story_attribution, heritage, location, founded_year, owner_name, owner_story, image_url, cover_image_url, photos, linked_experience_slug, active, hero_eyebrow, hero_title, hero_description')
    .eq('slug', slug);
  if (!isAdminPreview) shopQuery = shopQuery.eq('active', true);
  const { data: shopRaw, error: shopError } = await shopQuery.single();

  if (shopError && shopError.code !== 'PGRST116') {
    // PGRST116 = no rows found (notFound), anything else is a real error
    console.error('[ShopStorefront] Shop query error:', shopError);
    throw new Error(`Failed to load shop: ${shopError.message}`);
  }

  if (!shopRaw) notFound();

  // Sanitize shop data: ensure jsonb fields are arrays, not undefined/null
  const shop = {
    ...shopRaw,
    photos: Array.isArray(shopRaw.photos) ? shopRaw.photos : [],
  };

  // Fetch catalogs — include display_heading for editable collection heading
  let catalogQuery = supabase
    .from('shop_catalogs')
    .select('id, name, slug, description, display_heading, cover_image_url, active, display_order')
    .eq('shop_id', shop.id)
    .order('display_order', { ascending: true });
  if (!isAdminPreview) catalogQuery = catalogQuery.eq('active', true);
  const { data: catalogsRaw, error: catalogError } = await catalogQuery;

  if (catalogError) {
    console.error('[ShopStorefront] Catalog query error:', catalogError);
    // Surface the error rather than silently showing "Collection coming soon"
    throw new Error(`Failed to load catalogs: ${catalogError.message}`);
  }

  const catalogs = catalogsRaw ?? [];

  // Fetch products per catalog
  const catalogsWithProducts = await Promise.all(
    catalogs.map(async (catalog) => {
      let productQuery = supabase
        .from('shop_products')
        .select('id, name, slug, price, selling_price, compare_at_price, currency, product_type, mockup_url, image_url, featured, description, story_context, product_status, active, display_order')
        .eq('shop_id', shop.id)
        .eq('catalog_id', catalog.id)
        .order('featured', { ascending: false })
        .order('display_order', { ascending: true });
      if (!isAdminPreview) {
        productQuery = productQuery.eq('active', true).eq('product_status', 'active');
      }
      const { data: products, error: productError } = await productQuery;
      if (productError) {
        console.error(`[ShopStorefront] Product query error for catalog ${catalog.id}:`, productError);
        // Return catalog with empty products rather than crashing, but log clearly
      }
      return { ...catalog, products: products ?? [] };
    })
  );

  // Also fetch products not in any catalog (for shops without catalogs)
  let standaloneQuery = supabase
    .from('shop_products')
    .select('id, name, slug, price, selling_price, compare_at_price, currency, product_type, mockup_url, image_url, featured, description, story_context, product_status, active, display_order')
    .eq('shop_id', shop.id)
    .is('catalog_id', null)
    .order('featured', { ascending: false })
    .order('display_order', { ascending: true });
  if (!isAdminPreview) {
    standaloneQuery = standaloneQuery.eq('active', true).eq('product_status', 'active');
  }
  const { data: standaloneProducts, error: standaloneError } = await standaloneQuery;

  if (standaloneError) {
    console.error('[ShopStorefront] Standalone product query error:', standaloneError);
  }

  return (
    <>
      <Header />
      <ScrollAnimationInit />
      <main>
        <ShopStorefront
          shop={shop}
          catalogs={catalogsWithProducts}
          standaloneProducts={standaloneProducts ?? []}
          isAdminPreview={isAdminPreview}
        />
      </main>
      <Footer />
    </>
  );
}
