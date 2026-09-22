import React from 'react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import HeroSection from '@/app/components/HeroSection';
import IntroSection from '@/app/components/IntroSection';
import TenGuestSection from '@/app/components/TenGuestSection';
import ExperiencesSection from '@/app/components/ExperiencesSection';
import HowItWorksSection from '@/app/components/HowItWorksSection';
import HostsSection from '@/app/components/HostsSection';
import PhilosophySection from '@/app/components/PhilosophySection';
import LocalDiningSection from '@/app/components/LocalDiningSection';
import BrandExpansionSection from '@/app/components/BrandExpansionSection';
import ReviewsSection from '@/app/components/ReviewsSection';
import FinalCTASection from '@/app/components/FinalCTASection';
import MobileBookingBar from '@/app/components/MobileBookingBar';
import ScrollAnimationInit from '@/app/components/ScrollAnimationInit';

export default function HomePage() {
  return (
    <>
      <Header />
      <ScrollAnimationInit />
      <main>
        <HeroSection />
        <IntroSection />
        <TenGuestSection />
        <ExperiencesSection />
        <HowItWorksSection />
        <HostsSection />
        <PhilosophySection />
        <LocalDiningSection />
        <BrandExpansionSection />
        <ReviewsSection />
        <FinalCTASection />
      </main>
      <Footer />
      <MobileBookingBar />
    </>
  );
}