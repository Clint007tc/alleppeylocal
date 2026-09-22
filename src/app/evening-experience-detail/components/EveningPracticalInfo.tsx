'use client';

import React, { useState } from 'react';

const faqs = [
  {
    q: 'Where do we meet?',
    a: 'Your host will meet you at your accommodation in Alleppey town or a designated central meeting point. Exact pickup details are confirmed after booking.',
  },
  {
    q: 'What happens if it rains heavily?',
    a: 'Light rain is part of Kerala and we continue with appropriate equipment. In the case of heavy rain, unsafe road conditions or extreme weather, we will reschedule or offer a full refund.',
  },
  {
    q: 'What is the cancellation policy?',
    a: 'Free cancellation up to 48 hours before the experience. Cancellations within 48 hours are non-refundable. Cancellations by Hidden Road Tours due to weather or safety concerns receive a full refund.',
  },
  {
    q: 'Is the evening experience suitable for solo travelers?',
    a: 'Absolutely. Solo travelers are very welcome. The small group format (max 10 guests) means you will have genuine interaction with your host and other guests.',
  },
];

export default function EveningPracticalInfo() {
  const [open, setOpen] = useState<number | null>(null);

  return (
    <div className="animate-on-scroll space-y-8">
      <div>
        <h2 className="font-fraunces text-2xl text-foreground font-medium mb-5">Meeting & Pickup</h2>
        <div className="bg-card border border-border rounded-2xl p-6">
          <div className="grid sm:grid-cols-2 gap-5">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-muted mb-2">Pickup Zones</p>
              <ul className="space-y-1.5 text-sm text-foreground">
                {['Alleppey Town Centre', 'Punnamada Lake area', 'Alleppey Beach area', 'KSRTC Bus Stand vicinity']?.map((z) => (
                  <li key={z} className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-sand flex-shrink-0" />
                    {z}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-muted mb-2">Details</p>
              <div className="space-y-2 text-sm text-muted">
                <p>Meet time: <span className="text-foreground font-medium">3:30 PM</span></p>
                <p>Duration: <span className="text-foreground font-medium">~5.5 hours</span></p>
                <p>Returns to: <span className="text-foreground font-medium">Pickup point</span></p>
              </div>
            </div>
          </div>
          <a
            href="https://maps.google.com/?q=Alleppey+Kerala"
            target="_blank"
            rel="noopener noreferrer"
            className="mt-5 inline-flex items-center gap-2 text-sm text-primary font-medium hover:underline"
          >
            <span>📍</span> View on Google Maps
          </a>
        </div>
      </div>

      <div>
        <h2 className="font-fraunces text-2xl text-foreground font-medium mb-5">Common Questions</h2>
        <div className="space-y-3">
          {faqs?.map((faq, i) => (
            <div key={i} className="border border-border rounded-2xl overflow-hidden">
              <button
                onClick={() => setOpen(open === i ? null : i)}
                className="w-full flex items-center justify-between px-5 py-4 text-left"
              >
                <span className="text-sm font-semibold text-foreground pr-4">{faq?.q}</span>
                <span className={`text-muted transition-transform duration-300 flex-shrink-0 ${open === i ? 'rotate-180' : ''}`}>
                  ▾
                </span>
              </button>
              {open === i && (
                <div className="px-5 pb-5 text-sm text-muted leading-relaxed border-t border-border pt-4">
                  {faq?.a}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}