'use client';

import React, { useState } from 'react';

const availableDates = [
  { date: 'Mon, 21 Sep', spots: 8 },
  { date: 'Tue, 22 Sep', spots: 10 },
  { date: 'Wed, 23 Sep', spots: 3 },
  { date: 'Thu, 24 Sep', spots: 7 },
  { date: 'Fri, 25 Sep', spots: 0 },
  { date: 'Sat, 26 Sep', spots: 5 },
];

export default function ExperienceBookingWidget() {
  const [selectedDate, setSelectedDate] = useState(availableDates?.[0]?.date);
  const [guests, setGuests] = useState(2);

  const total = guests * 30;
  const waMessage = encodeURIComponent(
    `Hi, I'd like to book the Morning Experience on ${selectedDate} for ${guests} guest${guests > 1 ? 's' : ''}. Total: $${total}.`
  );

  return (
    <div className="bg-card border border-border rounded-3xl p-5 sm:p-6 shadow-xl">
      <div className="flex items-baseline justify-between mb-5 sm:mb-6">
        <div>
          <span className="font-fraunces text-2xl sm:text-3xl text-foreground font-medium">$30</span>
          <span className="text-muted-foreground text-sm ml-1">/ person</span>
        </div>
        <span className="text-xs text-lime font-semibold bg-lime/10 border border-lime/20 rounded-full px-3 py-1">Max 10 guests</span>
      </div>

      {/* Date Selection */}
      <div className="mb-4 sm:mb-5">
        <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-3">Select Date</p>
        <div className="grid grid-cols-3 gap-1.5 sm:gap-2">
          {availableDates?.map((d) => (
            <button
              key={d?.date}
              onClick={() => d?.spots > 0 && setSelectedDate(d?.date)}
              disabled={d?.spots === 0}
              className={`text-center py-2 px-1 rounded-xl border text-xs font-medium transition-all ${
                d?.spots === 0
                  ? 'opacity-40 cursor-not-allowed border-border text-muted-foreground'
                  : selectedDate === d?.date
                  ? 'text-white border-transparent shadow-sm'
                  : 'border-border text-foreground hover:border-primary/40'
              }`}
              style={selectedDate === d?.date && d?.spots > 0 ? { background: 'linear-gradient(135deg, #7C3AED, #EC4899)' } : {}}
            >
              <span className="block text-[10px]">{d?.date?.split(',')?.[0]}</span>
              <span className="block">{d?.date?.split(', ')?.[1]}</span>
              {d?.spots > 0 && (
                <span className="block text-[9px] mt-0.5 opacity-70">{d?.spots} left</span>
              )}
              {d?.spots === 0 && (
                <span className="block text-[9px] mt-0.5">Full</span>
              )}
            </button>
          ))}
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

      {/* Total */}
      <div className="flex justify-between items-center py-3.5 sm:py-4 border-t border-border mb-4 sm:mb-5">
        <span className="text-sm text-muted-foreground">Total ({guests} × $30)</span>
        <span className="font-semibold text-foreground">${total?.toLocaleString('en-US')}</span>
      </div>

      <a
        href={`https://wa.me/919774412301?text=${waMessage}`}
        target="_blank"
        rel="noopener noreferrer"
        className="w-full text-white font-semibold py-3.5 sm:py-4 rounded-2xl mb-3 shadow-sm flex items-center justify-center gap-2 transition-all hover:scale-105"
        style={{ background: 'linear-gradient(135deg, #7C3AED, #EC4899)' }}
      >
        Book Now — ${total}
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
          Max 10 guests — never crowded
        </div>
      </div>
    </div>
  );
}