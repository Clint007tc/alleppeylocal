import React from 'react';
import { notFound } from 'next/navigation';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import MobileBookingBar from '@/app/components/MobileBookingBar';
import ScrollAnimationInit from '@/app/components/ScrollAnimationInit';
import ShopDetail from './components/ShopDetail';
import { createClient } from '@/lib/supabase/server';

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const supabase = await createClient();
  const { data: shop } = await supabase
    .from('shops')
    .select('name, short_description, tagline, story')
    .eq('slug', slug)
    .eq('active', true)
    .single();

  if (!shop) return { title: 'Collection Not Found — Hidden Road Tours' };

  return {
    title: `${shop.name} — Heritage Collection | Hidden Road Tours`,
    description: shop.short_description ?? shop.tagline ?? shop.story?.slice(0, 160) ?? `Shop heritage merchandise from ${shop.name}.`,
  };
}

export const revalidate = 60;

export default async function ShopDetailPage({ params }: Props) {
  const { slug } = await params;
  const supabase = await createClient();

  const { data: shop } = await supabase
    .from('shops')
    .select('*')
    .eq('slug', slug)
    .eq('active', true)
    .single();

  if (!shop) notFound();

  const { data: rawProducts } = await supabase
    .from('shop_products')
    .select('*')
    .eq('shop_id', shop.id)
    .eq('active', true)
    .in('product_status', ['active'])
    .order('featured', { ascending: false })
    .order('sort_order', { ascending: true })
    .order('created_at', { ascending: true });

  // Fetch variants for each product
  const products = await Promise.all(
    (rawProducts ?? []).map(async (product) => {
      const { data: variants } = await supabase
        .from('product_variants')
        .select('id, variant_name, size, color, price_override, sku')
        .eq('product_id', product.id)
        .eq('active', true)
        .order('sort_order', { ascending: true });

      return {
        ...product,
        variants: (variants ?? []).map((v) => ({
          id: v.id,
          variantName: v.variant_name,
          size: v.size,
          color: v.color,
          priceOverride: v.price_override,
          sku: v.sku,
        })),
      };
    })
  );

  return (
    <>
      <Header />
      <ScrollAnimationInit />
      <main className="pb-20 lg:pb-0">
        <ShopDetail shop={shop} products={products} />
      </main>
      <Footer />
      <MobileBookingBar />
    </>
  );
}
