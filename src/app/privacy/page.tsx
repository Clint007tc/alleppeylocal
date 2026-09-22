import React from 'react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';

export const metadata = {
  title: 'Privacy Policy — Hidden Road Tours',
  description: 'Privacy policy for Hidden Road Tours. How we collect, use and protect your personal information.',
};

export default function PrivacyPage() {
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
              Privacy Policy
            </h1>
            <p className="text-foreground/50 text-sm mt-3">Last updated: September 2026</p>
          </div>
        </div>

        <div className="bg-background py-12 px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mx-auto">
            <div className="space-y-8 text-foreground/70 text-sm leading-relaxed">

              <section>
                <h2 className="font-fraunces text-xl text-foreground font-medium mb-3">1. Who We Are</h2>
                <p>
                  Hidden Road Tours operates small-group local experiences in Alappuzha (Alleppey), Kerala, India. This privacy policy explains how we handle personal information collected through our website and booking process.
                </p>
              </section>

              <section>
                <h2 className="font-fraunces text-xl text-foreground font-medium mb-3">2. Information We Collect</h2>
                <p>We may collect the following information when you make a booking or enquiry:</p>
                <ul className="mt-3 space-y-1.5 list-disc list-inside text-foreground/60">
                  <li>Your name</li>
                  <li>WhatsApp number or phone number</li>
                  <li>Email address (if provided)</li>
                  <li>Booking details (experience type, date, number of guests)</li>
                  <li>Dietary requirements or medical information relevant to your experience</li>
                </ul>
              </section>

              <section>
                <h2 className="font-fraunces text-xl text-foreground font-medium mb-3">3. How We Use Your Information</h2>
                <p>We use your information only to:</p>
                <ul className="mt-3 space-y-1.5 list-disc list-inside text-foreground/60">
                  <li>Confirm and manage your booking</li>
                  <li>Communicate with you about your experience</li>
                  <li>Respond to your enquiries</li>
                  <li>Improve our services</li>
                </ul>
                <p className="mt-3">
                  We do not sell, rent or share your personal information with third parties for marketing purposes.
                </p>
              </section>

              <section>
                <h2 className="font-fraunces text-xl text-foreground font-medium mb-3">4. WhatsApp Communications</h2>
                <p>
                  When you contact us or submit a booking request via WhatsApp, your message is received by our team directly. WhatsApp&apos;s own privacy policy governs the transmission of messages through their platform.
                </p>
              </section>

              <section>
                <h2 className="font-fraunces text-xl text-foreground font-medium mb-3">5. Data Retention</h2>
                <p>
                  We retain your booking information for as long as necessary to fulfil the purpose for which it was collected, or as required by applicable law. You may request deletion of your personal data by contacting us directly.
                </p>
              </section>

              <section>
                <h2 className="font-fraunces text-xl text-foreground font-medium mb-3">6. Cookies &amp; Analytics</h2>
                <p>
                  Our website may use cookies and analytics tools to understand how visitors use the site. This data is aggregated and does not personally identify you. You can disable cookies in your browser settings.
                </p>
              </section>

              <section>
                <h2 className="font-fraunces text-xl text-foreground font-medium mb-3">7. Your Rights</h2>
                <p>
                  You have the right to access, correct or request deletion of any personal information we hold about you. To exercise these rights, please contact us via WhatsApp or email.
                </p>
              </section>

              <section>
                <h2 className="font-fraunces text-xl text-foreground font-medium mb-3">8. Contact</h2>
                <p>
                  For any privacy-related questions, please contact us via{' '}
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
