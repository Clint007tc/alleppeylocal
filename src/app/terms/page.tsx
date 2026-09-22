import React from 'react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import Link from 'next/link';

export const metadata = {
  title: 'Terms & Conditions — Hidden Road Tours',
  description: 'Terms and conditions for Hidden Road Tours experiences in Alappuzha (Alleppey), Kerala, India.',
};

export default function TermsPage() {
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
              Terms &amp; Conditions
            </h1>
            <p className="text-foreground/50 text-sm mt-3">Last updated: September 2026</p>
          </div>
        </div>

        <div className="bg-background py-12 px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mx-auto prose prose-sm prose-invert max-w-none">
            <div className="space-y-8 text-foreground/70 text-sm leading-relaxed">

              <section>
                <h2 className="font-fraunces text-xl text-foreground font-medium mb-3">1. About These Terms</h2>
                <p>
                  These terms govern your use of the Hidden Road Tours website and your participation in any experience offered by Hidden Road Tours, based in Alappuzha (Alleppey), Kerala, India. By booking or enquiring about an experience, you agree to these terms.
                </p>
              </section>

              <section>
                <h2 className="font-fraunces text-xl text-foreground font-medium mb-3">2. Bookings</h2>
                <p>
                  All bookings are subject to availability. A booking is confirmed only when you receive written confirmation from Hidden Road Tours via WhatsApp or email. We reserve the right to decline any booking at our discretion.
                </p>
              </section>

              <section>
                <h2 className="font-fraunces text-xl text-foreground font-medium mb-3">3. Pricing</h2>
                <p>
                  All prices are displayed on the website and are subject to change without notice. The price confirmed at the time of booking is the price you will pay. Prices are per person unless otherwise stated.
                </p>
              </section>

              <section>
                <h2 className="font-fraunces text-xl text-foreground font-medium mb-3">4. Cancellation &amp; Refunds</h2>
                <p>
                  Please refer to our <Link href="/cancellation-policy" className="text-lime hover:underline">Cancellation Policy</Link> for full details on cancellations and refunds.
                </p>
              </section>

              <section>
                <h2 className="font-fraunces text-xl text-foreground font-medium mb-3">5. Participation &amp; Safety</h2>
                <p>
                  You participate in all experiences at your own risk. You must follow all instructions given by your host at all times. Hidden Road Tours reserves the right to exclude any participant whose behaviour poses a risk to themselves, other guests, or the host.
                </p>
                <p className="mt-3">
                  We do not claim specific licences, permits, certifications or insurance coverage beyond what we have actually obtained. We believe in honest communication.
                </p>
              </section>

              <section>
                <h2 className="font-fraunces text-xl text-foreground font-medium mb-3">6. Health &amp; Medical Conditions</h2>
                <p>
                  You are responsible for ensuring you are fit to participate in the experience you have booked. Please inform us of any relevant medical conditions, disabilities or dietary requirements at the time of booking.
                </p>
              </section>

              <section>
                <h2 className="font-fraunces text-xl text-foreground font-medium mb-3">7. Photography &amp; Media</h2>
                <p>
                  Hidden Road Tours may photograph or film experiences for promotional purposes. If you do not wish to appear in any promotional material, please inform your host before the experience begins.
                </p>
              </section>

              <section>
                <h2 className="font-fraunces text-xl text-foreground font-medium mb-3">8. Liability</h2>
                <p>
                  Hidden Road Tours is not liable for any loss, damage, injury or expense arising from circumstances beyond our reasonable control, including but not limited to weather, road conditions, or third-party actions. Our liability is limited to the amount paid for the experience.
                </p>
              </section>

              <section>
                <h2 className="font-fraunces text-xl text-foreground font-medium mb-3">9. Governing Law</h2>
                <p>
                  These terms are governed by the laws of India. Any disputes shall be subject to the jurisdiction of the courts of Kerala, India.
                </p>
              </section>

              <section>
                <h2 className="font-fraunces text-xl text-foreground font-medium mb-3">10. Contact</h2>
                <p>
                  For any questions about these terms, please contact us via{' '}
                  <a href="https://wa.me/919774412301" className="text-lime hover:underline" target="_blank" rel="noopener noreferrer">WhatsApp</a>{' '}
                  or email at hello@hiddenroadtours.com.
                </p>
              </section>

            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
