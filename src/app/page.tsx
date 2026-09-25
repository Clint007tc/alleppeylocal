export const dynamic = 'force-dynamic';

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
import { getActiveSessions } from '@/lib/sessions/sessionService';


// Revalidate every 60 seconds so admin changes reflect without redeployment
export const revalidate = 60;

export default async function HomePage() {
  const sessions = await getActiveSessions();

  const morningSession = sessions?.find((s) => s?.slug === 'morning') ?? null;
  const eveningSession = sessions?.find((s) => s?.slug === 'evening') ?? null;

  return (
    <>
      <Header />
      <ScrollAnimationInit />
      <main>
        <HeroSection morningSession={morningSession} eveningSession={eveningSession} />
        <IntroSection />
        <TenGuestSection />
        <ExperiencesSection morningSession={morningSession} eveningSession={eveningSession} />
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