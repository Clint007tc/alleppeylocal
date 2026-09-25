import React from 'react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import FAQClient from '@/app/faq/components/FAQClient';
import ScrollAnimationInit from '@/app/components/ScrollAnimationInit';
import MobileBookingBar from '@/app/components/MobileBookingBar';

export const metadata = {
  title: 'FAQ — Hidden Road Tours',
  description: 'Answers to common questions about Hidden Road Tours experiences, booking, safety, food and logistics.',
  alternates: {
    canonical: 'https://www.hiddenroadtours.com/faq',
  },
};

export default function FAQPage() {
  return (
    <>
      <Header />
      <ScrollAnimationInit />
      <main className="pb-20 lg:pb-0">
        {/* Hero */}
        <div className="bg-primary pt-24 sm:pt-28 pb-10 sm:pb-12 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
          <div className="absolute inset-0 hero-grain pointer-events-none" />
          <div className="max-w-3xl mx-auto relative z-10">
            <span className="inline-block text-xs font-semibold uppercase tracking-widest text-sand border border-sand/30 rounded-full px-3 py-1 mb-4">
              Questions
            </span>
            <h1 className="font-fraunces text-3xl sm:text-4xl md:text-5xl text-primary-foreground font-medium leading-tight mb-3 sm:mb-4">
              Everything you need to know.
            </h1>
            <p className="text-primary-foreground/55 text-sm sm:text-base">
              Can&apos;t find your answer? WhatsApp us directly and a local host will respond.
            </p>
          </div>
        </div>
        <FAQClient />
      </main>
      <Footer />
      <MobileBookingBar />
    </>
  );
}