'use client';

import React, { useState } from 'react';
import type { SessionConfig } from '@/lib/sessions/types';
import { formatTime, formatPrice } from '@/lib/sessions/formatters';

interface ExperienceBookingWidgetProps {
  session: SessionConfig | null;
}

export default function ExperienceBookingWidget({ session }: ExperienceBookingWidgetProps) {
  const [guests, setGuests] = useState(2);

  const maxGuests = session?.capacity ?? 10;
  const priceLabel = session ? formatPrice(session.price, session.currency) : null;
  const timeRange = session
    ? `${formatTime(session.startTime)} – ${formatTime(session.endTime)}`
    : null;

  const waMessage = encodeURIComponent(
    `Hi, I'd like to book the Morning Experience for ${guests} guest${guests > 1 ? 's' : ''}. Please let me know available dates.`
  );

  // If session is inactive, show unavailable state — do not allow booking
  if (session !== null && !session.active) {
    return (
      <div className="bg-card border border-border rounded-3xl p-5 sm:p-6 shadow-xl">
        <div className="text-center py-8">
          <p className="text-lg font-fraunces text-foreground mb-2">Currently Unavailable</p>
          <p className="text-sm text-muted-foreground">
            The Morning Experience is not currently available for booking. Please check back soon or contact us for more information.
          </p>
        </div>
      </div>
    );
  }

  // If session data could not be loaded, show a clear unavailable state
  if (session === null) {
    return (
      <div className="bg-card border border-border rounded-3xl p-5 sm:p-6 shadow-xl">
        <div className="text-center py-8">
          <p className="text-lg font-fraunces text-foreground mb-2">Session Unavailable</p>
          <p className="text-sm text-muted-foreground">
            Session information is currently unavailable. Please contact us directly via WhatsApp to check availability and pricing.
          </p>
          <a
            href="https://wa.me/919774412301"
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 inline-flex items-center gap-2 text-white font-semibold py-3 px-6 rounded-2xl transition-all hover:scale-105"
            style={{ background: 'linear-gradient(135deg, #7C3AED, #EC4899)' }}
          >
            <span>💬</span> Contact via WhatsApp
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-card border border-border rounded-3xl p-5 sm:p-6 shadow-xl">
      <div className="flex items-baseline justify-between mb-5 sm:mb-6">
        <div>
          {priceLabel ? (
            <>
              <span className="font-fraunces text-2xl sm:text-3xl text-foreground font-medium">{priceLabel}</span>
              <span className="text-muted-foreground text-sm ml-1">/ guest</span>
            </>
          ) : (
            <span className="text-muted-foreground text-sm">Price unavailable</span>
          )}
        </div>
        <span className="text-xs text-lime font-semibold bg-lime/10 border border-lime/20 rounded-full px-3 py-1">
          Up to {maxGuests} guests
        </span>
      </div>

      {/* Session time */}
      {timeRange && (
        <div className="mb-4 sm:mb-5">
          <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-1">Session Time</p>
          <p className="text-sm text-foreground">{timeRange}</p>
        </div>
      )}

      {/* Date Selection — placeholder until booking engine is connected */}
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
            onClick={() => setGuests(Math.min(maxGuests, guests + 1))}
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
          Up to {maxGuests} guests — never crowded
        </div>
      </div>
    </div>
  );
}