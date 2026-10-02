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
    .select('name, tagline, story')
    .eq('slug', slug)
    .eq('active', true)
    .single();

  if (!shop) return { title: 'Shop Not Found — Hidden Road Tours' };

  return {
    title: `${shop.name} — Hidden Road Tours Local Market`,
    description: shop.tagline ?? shop.story?.slice(0, 160) ?? `Shop heritage products from ${shop.name} on Hidden Road Tours.`,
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

  const { data: products } = await supabase
    .from('shop_products')
    .select('*')
    .eq('shop_id', shop.id)
    .eq('active', true)
    .order('sort_order', { ascending: true })
    .order('created_at', { ascending: true });

  return (
    <>
      <Header />
      <ScrollAnimationInit />
      <main className="pb-20 lg:pb-0">
        <ShopDetail shop={shop} products={products ?? []} />
      </main>
      <Footer />
      <MobileBookingBar />
    </>
  );
}
