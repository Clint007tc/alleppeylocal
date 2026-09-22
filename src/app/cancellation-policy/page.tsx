import React from 'react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import Link from 'next/link';

export const metadata = {
  title: 'Cancellation Policy — Hidden Road Tours',
  description: 'Cancellation and refund policy for Hidden Road Tours experiences in Alappuzha (Alleppey), Kerala.',
};

export default function CancellationPolicyPage() {
  return (
    <>
      <Header />
      <main className="pb-20 lg:pb-0">
        <div className="bg-background pt-24 sm:pt-28 pb-10 sm:pb-12 px-4 sm:px-6 lg:px-8 border-b border-border">
          <div className="max-w-3xl mx-auto">
            <span className="inline-block text-xs font-semibold uppercase tracking-widest text-lime border border-lime/30 rounded-full px-3 py-1 mb-4">
              Legal
            </span>
            <h1 className="font-fraunces text-3xl sm:text-4xl text-foreground font-medium leading-tight">
              Cancellation Policy
            </h1>
            <p className="text-foreground/50 text-sm mt-3">Last updated: September 2026</p>
          </div>
        </div>

        <div className="bg-background py-12 px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mx-auto">
            <div className="space-y-8 text-foreground/70 text-sm leading-relaxed">

              {/* Summary cards */}
              <div className="grid sm:grid-cols-3 gap-4">
                <div className="bg-card border border-lime/20 rounded-2xl p-5 text-center">
                  <p className="text-lime font-semibold text-base mb-1">Free Cancellation</p>
                  <p className="text-foreground/60 text-xs">More than 48 hours before the experience</p>
                </div>
                <div className="bg-card border border-border rounded-2xl p-5 text-center">
                  <p className="text-foreground font-semibold text-base mb-1">Non-Refundable</p>
                  <p className="text-foreground/60 text-xs">Within 48 hours of the experience</p>
                </div>
                <div className="bg-card border border-border rounded-2xl p-5 text-center">
                  <p className="text-foreground font-semibold text-base mb-1">Full Refund</p>
                  <p className="text-foreground/60 text-xs">If Hidden Road Tours cancels due to weather or safety</p>
                </div>
              </div>

              <section>
                <h2 className="font-fraunces text-xl text-foreground font-medium mb-3">Guest Cancellations</h2>
                <div className="space-y-4">
                  <div className="flex gap-4 p-4 bg-card border border-border rounded-2xl">
                    <span className="text-lime font-semibold text-sm whitespace-nowrap">48+ hours</span>
                    <p>Full refund. No questions asked. Cancel via WhatsApp or email at least 48 hours before your scheduled experience.</p>
                  </div>
                  <div className="flex gap-4 p-4 bg-card border border-border rounded-2xl">
                    <span className="text-foreground/60 font-semibold text-sm whitespace-nowrap">Under 48 hours</span>
                    <p>No refund. Cancellations made within 48 hours of the experience start time are non-refundable.</p>
                  </div>
                </div>
              </section>

              <section>
                <h2 className="font-fraunces text-xl text-foreground font-medium mb-3">Rescheduling</h2>
                <p>
                  You may reschedule your experience with at least 48 hours notice, subject to availability, at no additional cost. Please contact us via WhatsApp to arrange a reschedule.
                </p>
              </section>

              <section>
                <h2 className="font-fraunces text-xl text-foreground font-medium mb-3">Cancellations by Hidden Road Tours</h2>
                <p>
                  If Hidden Road Tours cancels an experience due to weather, safety concerns, or circumstances beyond our control, you will receive a full refund or the option to reschedule at no additional cost. We will notify you as early as possible.
                </p>
              </section>

              <section>
                <h2 className="font-fraunces text-xl text-foreground font-medium mb-3">Weather Policy</h2>
                <p>
                  Light rain is part of Kerala and experiences continue with appropriate equipment. In the case of heavy rain, unsafe road conditions or extreme weather that makes an experience unsafe, we will offer a reschedule or full refund. Your safety is not negotiable.
                </p>
              </section>

              <section>
                <h2 className="font-fraunces text-xl text-foreground font-medium mb-3">How to Cancel</h2>
                <p>
                  To cancel or reschedule, please contact us directly via{' '}
                  <a href="https://wa.me/919774412301" className="text-lime hover:underline" target="_blank" rel="noopener noreferrer">WhatsApp (+91 97744 12301)</a>{' '}
                  or email at hello@hiddenroadtours.com. Please include your name, booking date and experience type.
                </p>
              </section>

              <div className="rounded-2xl p-5 text-center" style={{ background: 'rgba(124,58,237,0.08)', border: '1px solid rgba(124,58,237,0.2)' }}>
                <p className="text-foreground/60 text-xs">
                  For full booking terms, see our{' '}
                  <Link href="/terms" className="text-lime hover:underline">Terms &amp; Conditions</Link>.
                </p>
              </div>

            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
