import React from 'react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import AboutStory from '@/app/about/components/AboutStory';
import AboutFleet from '@/app/about/components/AboutFleet';
import AboutSafety from '@/app/about/components/AboutSafety';
import AboutImpact from '@/app/about/components/AboutImpact';
import AboutContact from '@/app/about/components/AboutContact';
import ScrollAnimationInit from '@/app/components/ScrollAnimationInit';
import MobileBookingBar from '@/app/components/MobileBookingBar';

export const metadata = {
  title: 'Our Story — Hidden Road Tours',
  description: 'The story behind Hidden Road Tours. A boutique experience company built around local people, authentic food, village life and an obsessive focus on quality.',
  alternates: {
    canonical: 'https://www.hiddenroadtours.com/about',
  },
};

export default function AboutPage() {
  return (
    <>
      <Header />
      <ScrollAnimationInit />
      <main className="pb-20 lg:pb-0">
        {/* Hero */}
        <div className="bg-background pt-24 sm:pt-28 pb-10 sm:pb-12 px-4 sm:px-6 lg:px-8 relative overflow-hidden border-b border-border">
          <div className="absolute inset-0 hero-grain pointer-events-none" />
          <div className="absolute top-0 left-0 w-96 h-96 blob-green pointer-events-none opacity-60" />
          <div className="absolute top-0 right-0 w-64 h-64 blob-pink pointer-events-none opacity-40" />
          <div className="max-w-4xl mx-auto relative z-10">
            <span className="inline-block text-xs font-semibold uppercase tracking-widest text-lime border border-lime/30 rounded-full px-3 py-1 mb-4">
              Our Story
            </span>
            <h1 className="font-fraunces text-3xl sm:text-4xl md:text-5xl lg:text-6xl text-foreground font-medium leading-tight">
              THE ROAD
              <br />
              <span className="italic genz-text-gradient">LESS TRAVELLED.</span>
            </h1>
          </div>
        </div>
        <AboutStory />
        <AboutImpact />
        <AboutFleet />
        <AboutSafety />
        <AboutContact />
      </main>
      <Footer />
      <MobileBookingBar />
    </>
  );
}