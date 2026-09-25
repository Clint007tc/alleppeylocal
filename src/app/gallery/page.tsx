import React from 'react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import GalleryClient from '@/app/gallery/components/GalleryClient';
import ScrollAnimationInit from '@/app/components/ScrollAnimationInit';
import MobileBookingBar from '@/app/components/MobileBookingBar';

export const metadata = {
  title: 'Gallery — Hidden Road Tours',
  description: 'Real photographs from Alleppey. People, food, water, village life, adventure and our local hosts.',
  alternates: {
    canonical: 'https://www.hiddenroadtours.com/gallery',
  },
};

export default function GalleryPage() {
  return (
    <>
      <Header />
      <ScrollAnimationInit />
      <main className="pb-20 lg:pb-0">
        {/* Hero */}
        <div className="bg-primary pt-24 sm:pt-28 pb-10 sm:pb-12 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
          <div className="absolute inset-0 hero-grain pointer-events-none" />
          <div className="max-w-7xl mx-auto relative z-10">
            <span className="inline-block text-xs font-semibold uppercase tracking-widest text-sand border border-sand/30 rounded-full px-3 py-1 mb-4">
              Visual Stories
            </span>
            <h1 className="font-fraunces text-3xl sm:text-4xl md:text-5xl lg:text-6xl text-primary-foreground font-medium leading-tight">
              The Alleppey
              <br />
              <span className="italic text-sand">Journal.</span>
            </h1>
            <p className="text-primary-foreground/55 text-sm sm:text-base mt-3 sm:mt-4 max-w-lg">
              Real moments. Real people. Real Alleppey.
            </p>
          </div>
        </div>
        <GalleryClient />
      </main>
      <Footer />
      <MobileBookingBar />
    </>
  );
}