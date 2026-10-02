import React from 'react';
import { notFound } from 'next/navigation';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import ScrollAnimationInit from '@/app/components/ScrollAnimationInit';
import ProductDetail from './components/ProductDetail';
import { createClient } from '@/lib/supabase/server';

interface Props {
  params: Promise<{ slug: string; productSlug: string }>;
  searchParams: Promise<{ preview?: string }>;
}

export async function generateMetadata({ params }: Props) {
  const { slug, productSlug } = await params;
  const supabase = await createClient();

  const { data: shop } = await supabase
    .from('shops')
    .select('id, name, location')
    .eq('slug', slug)
    .eq('active', true)
    .single();

  if (!shop) return { title: 'Product Not Found' };

  const { data: product } = await supabase
    .from('shop_products')
    .select('name, description, selling_price, price, mockup_url')
    .eq('shop_id', shop.id)
    .eq('slug', productSlug)
    .eq('active', true)
    .eq('product_status', 'active')
    .single();

  if (!product) return { title: 'Product Not Found' };

  const location = shop.location ?? 'Kerala';
  return {
    title: `${product.name} | ${shop.name} ${location}`,
    description: product.description ?? `${product.name} from ${shop.name}. Made to order. Locally inspired merchandise.`,
    openGraph: {
      title: `${product.name} | ${shop.name} ${location}`,
      images: product.mockup_url ? [product.mockup_url] : [],
    },
  };
}

export const revalidate = 60;

export default async function ProductPage({ params, searchParams }: Props) {
  const { slug, productSlug } = await params;
  const { preview } = await searchParams;
  const supabase = await createClient();

  const isAdminPreview = preview === 'admin';

  let shopQuery = supabase.from('shops').select('*').eq('slug', slug);
  if (!isAdminPreview) shopQuery = shopQuery.eq('active', true);
  const { data: shop } = await shopQuery.single();

  if (!shop) notFound();

  let productQuery = supabase
    .from('shop_products')
    .select('*')
    .eq('shop_id', shop.id)
    .eq('slug', productSlug);
  if (!isAdminPreview) {
    productQuery = productQuery.eq('active', true).eq('product_status', 'active');
  }
  const { data: product } = await productQuery.single();

  if (!product) notFound();

  // Verify catalog is active if product belongs to one (skip for admin preview)
  if (!isAdminPreview && product.catalog_id) {
    const { data: catalog } = await supabase
      .from('shop_catalogs')
      .select('active')
      .eq('id', product.catalog_id)
      .single();
    if (!catalog || !catalog.active) notFound();
  }

  const { data: variants } = await supabase
    .from('product_variants')
    .select('id, variant_name, size, color, price_override, sku, active')
    .eq('product_id', product.id)
    .eq('active', true)
    .order('sort_order', { ascending: true });

  return (
    <>
      <Header />
      <ScrollAnimationInit />
      <main>
        <ProductDetail
          shop={shop}
          product={product}
          variants={variants ?? []}
          isAdminPreview={isAdminPreview}
        />
      </main>
      <Footer />
    </>
  );
}
