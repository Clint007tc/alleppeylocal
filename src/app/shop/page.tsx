import React from 'react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import MobileBookingBar from '@/app/components/MobileBookingBar';
import ScrollAnimationInit from '@/app/components/ScrollAnimationInit';
import ShopListings from './components/ShopListings';
import { createPublicClient } from '@/lib/supabase/public';

export const metadata = {
  title: 'Heritage Collections — Hidden Road Tours',
  description: 'Story-driven print-on-demand merchandise from Alleppey. Each collection is connected to a real local shop, craft, or heritage story from the backwaters of Kerala.',
  alternates: {
    canonical: 'https://www.hiddenroadtours.com/shop',
  },
};

export const revalidate = 60;

export default async function ShopPage() {
  const supabase = createPublicClient();
  const { data: shops, error: shopsError } = await supabase?.from('shops')?.select('id, name, slug, short_description, tagline, story, location, founded_year, cover_image_url, image_url, featured, linked_experience_slug')?.eq('active', true)?.order('featured', { ascending: false })?.order('created_at', { ascending: true });

  if (shopsError) {
    console.error('[shop/page] shops query error:', JSON.stringify(shopsError));
  }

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
              Heritage Collections
            </span>
            <h1 className="font-fraunces text-3xl sm:text-4xl md:text-5xl lg:text-6xl text-foreground font-medium leading-tight mb-4">
              STORIES FROM
              <br />
              <span className="italic genz-text-gradient">ALLEPPEY.</span>
            </h1>
            <p className="text-foreground/60 text-base sm:text-lg max-w-2xl leading-relaxed">
              Every product here carries a story. A historic restaurant, toddy tappers, coir weavers, country boat builders — families who have shaped Alleppey for generations. Scan a QR code in the shop, or discover collections here.
            </p>
            <div className="mt-6 flex items-center gap-3 flex-wrap">
              <span className="text-xs text-foreground/40 uppercase tracking-widest">Print-on-Demand</span>
              <span className="w-1 h-1 rounded-full bg-foreground/20" />
              <span className="text-xs text-foreground/40 uppercase tracking-widest">Cash on Delivery</span>
              <span className="w-1 h-1 rounded-full bg-foreground/20" />
              <span className="text-xs text-foreground/40 uppercase tracking-widest">Same-Day Delivery</span>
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
