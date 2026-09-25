'use client';

import React, { useState } from 'react';

// NOTE: availableDates and spot counts are placeholder data.
// These will be replaced by real-time data from the booking backend (Supabase) in a future step.
// Price ($30/person) will also be supplied by the backend.
const PRICE_PER_PERSON = 30;

export default function ExperienceBookingWidget() {
  const [guests, setGuests] = useState(2);

  const total = guests * PRICE_PER_PERSON;
  const waMessage = encodeURIComponent(
    `Hi, I'd like to book the Morning Experience for ${guests} guest${guests > 1 ? 's' : ''}. Please let me know available dates.`
  );

  return (
    <div className="bg-card border border-border rounded-3xl p-5 sm:p-6 shadow-xl">
      <div className="flex items-baseline justify-between mb-5 sm:mb-6">
        <div>
          <span className="font-fraunces text-2xl sm:text-3xl text-foreground font-medium">₹{PRICE_PER_PERSON * 83}</span>
          <span className="text-muted-foreground text-sm ml-1">/ person</span>
        </div>
        <span className="text-xs text-lime font-semibold bg-lime/10 border border-lime/20 rounded-full px-3 py-1">Up to 10 guests</span>
      </div>

      {/* Date Selection — placeholder until backend is connected */}
      <div className="mb-4 sm:mb-5">
        <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-3">Select Date</p>
        <div className="rounded-2xl border border-border bg-background/50 p-4 text-center">
          <p className="text-sm text-muted-foreground">Contact us via WhatsApp to check availability for your preferred date.</p>
        </div>
      </div>

      {/* Guest Count */}
      <div className="mb-5 sm:mb-6">
        <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-3">Guests</p>
        <div className="flex items-center gap-4 border border-border rounded-2xl p-3 bg-card">
          <button
            onClick={() => setGuests(Math.max(1, guests - 1))}
            className="w-8 h-8 rounded-full border border-border flex items-center justify-center text-foreground hover:border-primary/30 transition-colors font-medium"
          >
            −
          </button>
          <span className="flex-1 text-center font-semibold text-foreground">{guests} {guests === 1 ? 'guest' : 'guests'}</span>
          <button
            onClick={() => setGuests(Math.min(10, guests + 1))}
            className="w-8 h-8 rounded-full border border-border flex items-center justify-center text-foreground hover:border-primary/30 transition-colors font-medium"
          >
            +
          </button>
        </div>
      </div>

      <a
        href={`https://wa.me/919774412301?text=${waMessage}`}
        target="_blank"
        rel="noopener noreferrer"
        className="w-full text-white font-semibold py-3.5 sm:py-4 rounded-2xl mb-3 shadow-sm flex items-center justify-center gap-2 transition-all hover:scale-105"
        style={{ background: 'linear-gradient(135deg, #7C3AED, #EC4899)' }}
      >
        Check Availability
      </a>
      <a
        href={`https://wa.me/919774412301?text=${waMessage}`}
        target="_blank"
        rel="noopener noreferrer"
        className="w-full border border-border text-foreground font-medium py-3 sm:py-3.5 rounded-2xl hover:bg-foreground/5 hover:border-primary/20 transition-colors flex items-center justify-center gap-2 text-sm"
      >
        <span>💬</span> Book via WhatsApp
      </a>

      <div className="mt-4 sm:mt-5 space-y-2">
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <span className="text-lime font-semibold">✓</span>
          Free cancellation up to 48 hours before
        </div>
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <span className="text-lime font-semibold">✓</span>
          Includes Kerala breakfast
        </div>
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <span className="text-lime font-semibold">✓</span>
          Up to 10 guests — never crowded
        </div>
      </div>
    </div>
  );
}