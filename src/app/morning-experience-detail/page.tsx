export const dynamic = 'force-dynamic';

import React from 'react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import ExperienceHero from '@/app/morning-experience-detail/components/ExperienceHero';
import ExperienceBookingWidget from '@/app/morning-experience-detail/components/ExperienceBookingWidget';
import ExperienceTimeline from '@/app/morning-experience-detail/components/ExperienceTimeline';
import ExperienceInclusions from '@/app/morning-experience-detail/components/ExperienceInclusions';
import ExperiencePracticalInfo from '@/app/morning-experience-detail/components/ExperiencePracticalInfo';
import MobileBookingBar from '@/app/components/MobileBookingBar';
import ScrollAnimationInit from '@/app/components/ScrollAnimationInit';
import { getSessionBySlug } from '@/lib/sessions/sessionService';

// Revalidate every 60 seconds so admin changes reflect without redeployment
export const revalidate = 60;

export const metadata = {
  title: 'Alleppey Before The World Wakes Up — Hidden Road Tours',
  description: 'Start your day as Alleppey wakes up. Sunrise, toddy tapping, local fishermen, Kuttanad paddy fields and authentic Kerala breakfast. Up to 10 guests per experience.',
  alternates: {
    canonical: 'https://www.hiddenroadtours.com/morning-experience-detail',
  },
};

export default async function MorningExperiencePage() {
  const session = await getSessionBySlug('morning');

  return (
    <>
      <Header />
      <ScrollAnimationInit />
      <main className="pb-20 lg:pb-0">
        <ExperienceHero session={session} />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid lg:grid-cols-3 gap-10 items-start">
            <div className="lg:col-span-2 space-y-12">
              <ExperienceTimeline />
              <ExperienceInclusions />
              <ExperiencePracticalInfo />
            </div>
            <div className="lg:col-span-1">
              <div className="sticky top-24">
                <ExperienceBookingWidget session={session} />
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