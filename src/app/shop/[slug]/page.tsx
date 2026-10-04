import React from 'react';
import { notFound } from 'next/navigation';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import ScrollAnimationInit from '@/app/components/ScrollAnimationInit';
import ShopStorefront from './components/ShopStorefront';
import { createPublicClient } from '@/lib/supabase/public';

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
  const supabase = createPublicClient();

  // Admin preview mode: allow viewing inactive shop/catalogs/products
  const isAdminPreview = preview === 'admin';

  // Fetch full shop record including all editable fields
  let shopQuery = supabase
    .from('shops')
    .select('id, name, slug, tagline, short_description, story, story_heading, story_attribution, heritage, location, founded_year, owner_name, owner_story, image_url, cover_image_url, photos, linked_experience_slug, active, hero_eyebrow, hero_title, hero_description')
    .eq('slug', slug);
  if (!isAdminPreview) shopQuery = shopQuery.eq('active', true);
  const { data: shopRaw } = await shopQuery.single();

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
  const { data: catalogs } = await catalogQuery;

  // Fetch products per catalog
  const catalogsWithProducts = await Promise.all(
    (catalogs ?? []).map(async (catalog) => {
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
      const { data: products } = await productQuery;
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
  const { data: standaloneProducts } = await standaloneQuery;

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
