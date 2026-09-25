'use client';

import React, { useState } from 'react';
import Link from 'next/link';

const faqSections = [
  {
    category: 'The Experience',
    items: [
      {
        q: 'Why only 10 guests per experience?',
        a: "Because we believe you can't experience local life from inside a crowd. Up to 10 guests per experience — morning and evening separately — is a deliberate decision, not a capacity limitation. Smaller groups mean more conversation, more flexibility, more interaction with local people and a genuinely personal experience. Together, never more than 20 guests per day.",
      },
      {
        q: 'Are the experiences suitable for solo travelers?',
        a: 'Absolutely. Solo travelers are very welcome. The small group format (max 10 guests per experience) means you will have genuine interaction with your host and fellow guests. Many of our best experiences have been with solo travelers.',
      },
      {
        q: 'Can couples book privately?',
        a: 'Yes. We offer private versions of both experiences for couples, families and small groups. Contact us via WhatsApp to discuss a private experience tailored to your interests.',
      },
      {
        q: 'Can I join without riding a scooter?',
        a: 'Yes. You are a passenger on our company vehicles, operated by your trained local host at all times. You do not need to drive, ride or have any prior experience on two-wheelers.',
      },
      {
        q: 'Are children allowed?',
        a: 'We welcome families. Please contact us in advance so we can discuss the most appropriate arrangement based on the ages of your children and the nature of the experience.',
      },
    ],
  },
  {
    category: 'Booking',
    items: [
      {
        q: 'How far in advance should I book?',
        a: 'We recommend booking at least 48–72 hours in advance to guarantee availability. Same-day bookings may be possible — contact us via WhatsApp to check.',
      },
      {
        q: 'What is included in the price?',
        a: 'Both experiences include your trained local host, company transportation, safety equipment (helmets), food (breakfast for Morning, dinner for Evening), selected activities and photography moments. See the individual experience pages for full details.',
      },
      {
        q: 'Do you provide hotel pickup?',
        a: 'We operate pickup from designated zones within Alleppey town. If your accommodation is outside these zones, we will arrange a convenient nearby meeting point. Exact details are confirmed after booking.',
      },
      {
        q: 'How can I book?',
        a: 'You can book directly through the website, via WhatsApp, or through our partner platforms (Klook, Viator, GetYourGuide) when available. Direct bookings receive the best availability and pricing.',
      },
    ],
  },
  {
    category: 'Safety & Logistics',
    items: [
      {
        q: 'What type of vehicles do you use?',
        a: 'We use our own maintained fleet of vehicles. All vehicles are regularly inspected and maintained to our own standards. Your host operates the vehicle at all times.',
      },
      {
        q: 'What safety equipment is provided?',
        a: 'Helmets are provided for all guests on all experiences. Additional safety equipment is provided where relevant to specific activities.',
      },
      {
        q: 'What happens if it rains?',
        a: 'Light rain is part of Kerala — we continue with appropriate equipment and clothing. In the case of heavy rain, unsafe road conditions or extreme weather, we will offer a reschedule or full refund. Your safety is not negotiable.',
      },
      {
        q: 'What happens if an activity is cancelled due to weather?',
        a: 'If we cancel an experience due to weather or safety concerns, you will receive a full refund or the option to reschedule at no additional cost.',
      },
    ],
  },
  {
    category: 'Food & Dietary',
    items: [
      {
        q: 'Is vegetarian food available?',
        a: 'Yes. Vegetarian options are available on both experiences. Please let us know your dietary preference at the time of booking.',
      },
      {
        q: 'Can you accommodate food allergies?',
        a: 'Please inform us of any food allergies or dietary requirements at the time of booking. We will do our best to accommodate you and communicate clearly with our food partners.',
      },
      {
        q: 'Is halal food available?',
        a: 'Please contact us directly to discuss halal requirements. We will confirm what can be accommodated for your specific experience.',
      },
      {
        q: 'What does the food experience involve?',
        a: 'The Morning experience ends with an authentic Kerala breakfast. The Evening experience includes a private Kerala dinner. Both are prepared by carefully selected local hosts in genuine local settings.',
      },
    ],
  },
  {
    category: 'Cancellation',
    items: [
      {
        q: 'What is the cancellation policy?',
        a: 'Free cancellation is available up to 48 hours before the experience. Cancellations made within 48 hours of the experience are non-refundable. If Hidden Road Tours cancels due to weather or safety concerns, a full refund is provided.',
      },
      {
        q: 'Can I reschedule?',
        a: 'Yes. You can reschedule with at least 48 hours notice at no additional cost, subject to availability.',
      },
    ],
  },
];

export default function FAQClient() {
  const [openSection, setOpenSection] = useState<string | null>(null);
  const [openItem, setOpenItem] = useState<string | null>(null);

  return (
    <section className="bg-cream py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto">
        <div className="space-y-6">
          {faqSections?.map((section) => (
            <div key={section?.category} className="bg-card border border-border rounded-3xl overflow-hidden">
              {/* Section Header */}
              <button
                onClick={() => setOpenSection(openSection === section?.category ? null : section?.category)}
                className="w-full flex items-center justify-between px-6 py-5 text-left"
              >
                <span className="font-fraunces text-lg font-medium text-foreground">{section?.category}</span>
                <span className={`text-muted transition-transform duration-300 text-lg ${openSection === section?.category ? 'rotate-180' : ''}`}>
                  ▾
                </span>
              </button>

              {/* Items */}
              {openSection === section?.category && (
                <div className="border-t border-border divide-y divide-border">
                  {section?.items?.map((item, i) => {
                    const key = `${section?.category}-${i}`;
                    return (
                      <div key={key}>
                        <button
                          onClick={() => setOpenItem(openItem === key ? null : key)}
                          className="w-full flex items-center justify-between px-6 py-4 text-left"
                        >
                          <span className="text-sm font-semibold text-foreground pr-6">{item?.q}</span>
                          <span className={`text-muted transition-transform duration-300 flex-shrink-0 ${openItem === key ? 'rotate-180' : ''}`}>
                            ▾
                          </span>
                        </button>
                        {openItem === key && (
                          <div className="px-6 pb-5 text-sm text-muted leading-relaxed">
                            {item?.a}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          ))}
        </div>

        {/* CTA */}
        <div className="mt-12 bg-primary rounded-3xl p-8 text-center relative overflow-hidden">
          <div className="absolute inset-0 hero-grain pointer-events-none" />
          <div className="relative z-10">
            <p className="font-fraunces text-2xl text-primary-foreground font-medium mb-2">
              Still have a question?
            </p>
            <p className="text-primary-foreground/60 text-sm mb-6">
              A local host will answer you directly.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <a
                href="https://wa.me/919774412301"
                target="_blank"
                rel="noopener noreferrer"
                className="bg-sand text-primary font-semibold px-6 py-3 rounded-full text-sm hover:shadow-lg transition-all"
              >
                💬 Chat on WhatsApp
              </a>
              <Link
                href="/#experiences"
                className="border border-primary-foreground/30 text-primary-foreground font-medium px-6 py-3 rounded-full text-sm hover:bg-primary-foreground/10 transition-all"
              >
                Book Your Experience
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}