import React from 'react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import MobileBookingBar from '@/app/components/MobileBookingBar';
import ScrollAnimationInit from '@/app/components/ScrollAnimationInit';
import ShopListings from './components/ShopListings';
import { createClient } from '@/lib/supabase/server';

export const metadata = {
  title: 'Local Market — Hidden Road Tours',
  description: 'Shop heritage products from local Alleppey artisans and craftspeople. Coir weavers, spice growers, potters — each with a story rooted in Kerala.',
  alternates: {
    canonical: 'https://www.hiddenroadtours.com/shop',
  },
};

export const revalidate = 60;

export default async function ShopPage() {
  const supabase = await createClient();
  const { data: shops } = await supabase?.from('shops')?.select('id, name, slug, tagline, story, heritage, location, founded_year, owner_name, image_url, cover_image_url, featured, linked_experience_slug')?.eq('active', true)?.order('featured', { ascending: false })?.order('created_at', { ascending: true });

  return (
    <>
      <Header />
      <ScrollAnimationInit />
      <main className="pb-20 lg:pb-0">
        {/* Hero */}
        <div className="bg-background pt-24 sm:pt-28 pb-12 sm:pb-16 px-4 sm:px-6 lg:px-8 relative overflow-hidden border-b border-border">
          <div className="absolute inset-0 hero-grain pointer-events-none" />
          <div className="absolute top-0 left-0 w-96 h-96 blob-green pointer-events-none opacity-50" />
          <div className="absolute top-0 right-0 w-64 h-64 blob-pink pointer-events-none opacity-30" />
          <div className="max-w-4xl mx-auto relative z-10">
            <span className="inline-block text-xs font-semibold uppercase tracking-widest text-lime border border-lime/30 rounded-full px-3 py-1 mb-4">
              Local Market
            </span>
            <h1 className="font-fraunces text-3xl sm:text-4xl md:text-5xl lg:text-6xl text-foreground font-medium leading-tight mb-4">
              MADE IN
              <br />
              <span className="italic genz-text-gradient">ALLEPPEY.</span>
            </h1>
            <p className="text-foreground/60 text-base sm:text-lg max-w-2xl leading-relaxed">
              Every product here carries a story. Coir weavers, spice growers, potters — families who have practised their craft for generations along the backwaters of Kerala. Take a piece of the real Alleppey home.
            </p>
            <div className="mt-6 flex items-center gap-3">
              <span className="text-xs text-foreground/40 uppercase tracking-widest">Cash on Delivery</span>
              <span className="w-1 h-1 rounded-full bg-foreground/20" />
              <span className="text-xs text-foreground/40 uppercase tracking-widest">Ships across India</span>
              <span className="w-1 h-1 rounded-full bg-foreground/20" />
              <span className="text-xs text-foreground/40 uppercase tracking-widest">Artisan-made</span>
            </div>
          </div>
        </div>

        <ShopListings shops={shops ?? []} />
      </main>
      <Footer />
      <MobileBookingBar />
    </>
  );
}
