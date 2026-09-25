export const dynamic = 'force-dynamic';

import React from 'react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import EveningHero from '@/app/evening-experience-detail/components/EveningHero';
import EveningBookingWidget from '@/app/evening-experience-detail/components/EveningBookingWidget';
import EveningTimeline from '@/app/evening-experience-detail/components/EveningTimeline';
import EveningInclusions from '@/app/evening-experience-detail/components/EveningInclusions';
import EveningPracticalInfo from '@/app/evening-experience-detail/components/EveningPracticalInfo';
import MobileBookingBar from '@/app/components/MobileBookingBar';
import ScrollAnimationInit from '@/app/components/ScrollAnimationInit';
import { getSessionBySlug } from '@/lib/sessions/sessionService';

// Revalidate every 60 seconds so admin changes reflect without redeployment
export const revalidate = 60;

export const metadata = {
  title: 'Alleppey After Hours — Hidden Road Tours',
  description: 'Golden hour coast, beach football, village exploration, local history and private Kerala dinner. An evening with real Alleppey. Up to 10 guests per experience.',
  alternates: {
    canonical: 'https://www.hiddenroadtours.com/evening-experience-detail',
  },
};

export default async function EveningExperiencePage() {
  const session = await getSessionBySlug('evening');

  return (
    <>
      <Header />
      <ScrollAnimationInit />
      <main className="pb-20 lg:pb-0">
        <EveningHero session={session} />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid lg:grid-cols-3 gap-10 items-start">
            <div className="lg:col-span-2 space-y-12">
              <EveningTimeline />
              <EveningInclusions />
              <EveningPracticalInfo />
            </div>
            <div className="lg:col-span-1">
              <div className="sticky top-24">
                <EveningBookingWidget session={session} />
              </div>
            </div>
          </div>
        </div>
      </main>
      <Footer />
      <MobileBookingBar />
    </>
  );
}