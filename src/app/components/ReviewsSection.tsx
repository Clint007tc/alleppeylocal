import React from 'react';

export default function ReviewsSection() {
  return (
    <section id="reviews" className="bg-background py-16 sm:py-20 md:py-24 px-4 sm:px-6 lg:px-8 border-y border-border">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-10 sm:mb-12">
          <span className="inline-block text-xs font-semibold uppercase tracking-widest text-lime border border-lime/30 rounded-full px-3 py-1 mb-4 sm:mb-5">
            Guest Stories
          </span>
          <h2 className="font-fraunces text-2xl sm:text-3xl md:text-4xl text-foreground font-medium mb-3 sm:mb-4">
            They came as travelers.
            <br />
            <span className="italic genz-text-gradient">They left with local stories.</span>
          </h2>
          <p className="text-muted-foreground text-sm sm:text-base max-w-lg mx-auto leading-relaxed">
            We&apos;re just getting started. Reviews from our first guests will appear here soon.
          </p>
        </div>

        {/* Coming soon placeholder — no fake reviews */}
        <div className="flex flex-col items-center justify-center py-12 sm:py-16 rounded-3xl border border-dashed border-border bg-card/40">
          <span className="text-4xl mb-4">🌿</span>
          <p className="text-foreground/60 text-sm font-medium mb-2">Genuine reviews coming soon</p>
          <p className="text-muted-foreground/50 text-xs text-center max-w-xs leading-relaxed">
            Reviews will be integrated from Google, TripAdvisor and Klook once available.
          </p>
        </div>
      </div>
    </section>
  );
}