import React from 'react';
import { notFound } from 'next/navigation';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import MobileBookingBar from '@/app/components/MobileBookingBar';
import ScrollAnimationInit from '@/app/components/ScrollAnimationInit';
import ProductDetail from './components/ProductDetail';
import { createClient } from '@/lib/supabase/server';

interface Props {
  params: Promise<{ slug: string; productSlug: string }>;
}

export async function generateMetadata({ params }: Props) {
  const { slug, productSlug } = await params;
  const supabase = await createClient();

  const { data: shop } = await supabase
    .from('shops')
    .select('id, name')
    .eq('slug', slug)
    .eq('active', true)
    .single();

  if (!shop) return { title: 'Product Not Found — Hidden Road Tours' };

  const { data: product } = await supabase
    .from('shop_products')
    .select('name, description, price, selling_price, mockup_url')
    .eq('shop_id', shop.id)
    .eq('slug', productSlug)
    .eq('active', true)
    .eq('product_status', 'active')
    .single();

  if (!product) return { title: 'Product Not Found — Hidden Road Tours' };

  return {
    title: `${product.name} — ${shop.name} | Hidden Road Tours`,
    description: product.description ?? `${product.name} from ${shop.name}. Made to order.`,
    openGraph: {
      images: product.mockup_url ? [product.mockup_url] : [],
    },
  };
}

export const revalidate = 60;

export default async function ProductPage({ params }: Props) {
  const { slug, productSlug } = await params;
  const supabase = await createClient();

  const { data: shop } = await supabase
    .from('shops')
    .select('*')
    .eq('slug', slug)
    .eq('active', true)
    .single();

  if (!shop) notFound();

  const { data: product } = await supabase
    .from('shop_products')
    .select('*')
    .eq('shop_id', shop.id)
    .eq('slug', productSlug)
    .eq('active', true)
    .eq('product_status', 'active')
    .single();

  if (!product) notFound();

  // Verify catalog is active if product belongs to one
  if (product.catalog_id) {
    const { data: catalog } = await supabase
      .from('shop_catalogs')
      .select('active, name')
      .eq('id', product.catalog_id)
      .single();
    if (!catalog || !catalog.active) notFound();
  }

  const { data: variants } = await supabase
    .from('product_variants')
    .select('id, variant_name, size, color, price_override, sku')
    .eq('product_id', product.id)
    .eq('active', true)
    .order('sort_order', { ascending: true });

  return (
    <>
      <Header />
      <ScrollAnimationInit />
      <main className="pb-20 lg:pb-0">
        <ProductDetail shop={shop} product={product} variants={variants ?? []} />
      </main>
      <Footer />
      <MobileBookingBar />
    </>
  );
}
