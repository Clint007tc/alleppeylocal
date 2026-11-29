import React from 'react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import ScrollAnimationInit from '@/app/components/ScrollAnimationInit';
import PrivateExperiencesHero from './components/PrivateExperiencesHero';
import PrivateExperienceTypes from './components/PrivateExperienceTypes';
import PrivateRequestForm from './components/PrivateRequestForm';

export const metadata = {
  title: 'Private & Bespoke Experiences — Hidden Road Tours',
  description: 'Couple retreats, family adventures, photography tours, and celebration experiences in Alleppey. Request a custom itinerary tailored entirely to you.',
  alternates: {
    canonical: 'https://www.hiddenroadtours.com/private-experiences',
  },
};

export default function PrivateExperiencesPage() {
  return (
    <>
      <Header />
      <ScrollAnimationInit />
      <main className="pb-20 lg:pb-0">
        <PrivateExperiencesHero />
        <PrivateExperienceTypes />
        <PrivateRequestForm />
      </main>
      <Footer />
    </>
  );
}
