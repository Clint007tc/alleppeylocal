import React from 'react';

export default function TenGuestSection() {
  return (
    <section className="bg-card py-16 sm:py-20 md:py-28 px-4 sm:px-6 lg:px-8 relative overflow-hidden border-y border-border">
      {/* Background texture */}
      <div className="absolute inset-0 hero-grain pointer-events-none" />
      <div className="absolute top-0 left-0 w-96 h-96 blob-green pointer-events-none opacity-50" />
      <div className="absolute bottom-0 right-0 w-80 h-80 blob-pink pointer-events-none opacity-40" />

      <div className="max-w-7xl mx-auto relative z-10">
        <div className="grid lg:grid-cols-2 gap-10 sm:gap-12 lg:gap-16 items-center">
          {/* Left: Big Number + Statement */}
          <div className="animate-on-scroll">
            <div className="mb-2">
              <span className="font-fraunces text-[7rem] sm:text-[9rem] md:text-[11rem] leading-none font-light genz-text-gradient">
                10
              </span>
            </div>
            <h2 className="font-fraunces text-2xl sm:text-3xl md:text-4xl text-foreground font-medium mb-4 sm:mb-5 leading-tight">
              UP TO 10 GUESTS PER EXPERIENCE.
            </h2>
            <p className="text-muted-foreground text-sm sm:text-base leading-relaxed max-w-md mb-6">
              We don&apos;t want to show thousands of people the same places. We want to take a few people somewhere meaningful. Up to 10 in the morning, up to 10 in the evening — never more than 20 per day.
            </p>
            <div className="flex gap-6 sm:gap-8">
              <div className="border-l-2 border-lime pl-4">
                <p className="font-fraunces text-2xl sm:text-3xl text-lime font-medium">10</p>
                <p className="text-muted-foreground text-xs uppercase tracking-widest mt-1">Morning guests</p>
              </div>
              <div className="border-l-2 border-pink/60 pl-4">
                <p className="font-fraunces text-2xl sm:text-3xl text-pink font-medium">10</p>
                <p className="text-muted-foreground text-xs uppercase tracking-widest mt-1">Evening guests</p>
              </div>
            </div>
          </div>

          {/* Right: Comparison + Quote */}
          <div className="animate-on-scroll" style={{ transitionDelay: '150ms' }}>
            <p className="text-muted-foreground text-sm sm:text-base leading-relaxed mb-6 sm:mb-8">
              Ten guests in the morning. Ten guests in the evening. That&apos;s it. This communicates scarcity, intimacy and quality — not as a marketing trick, but as a genuine commitment to the experience.
            </p>

            {/* Comparison */}
            <div className="grid grid-cols-2 gap-3 sm:gap-4 mb-6 sm:mb-8">
              {/* Large tour */}
              <div className="border border-border rounded-2xl p-4 sm:p-5 bg-background/50">
                <p className="text-muted-foreground text-xs uppercase tracking-widest mb-3 sm:mb-4 font-semibold">Standard Tour</p>
                <ul className="space-y-2">
                  {['Crowds', 'Fixed schedule', 'Rushed', 'Impersonal', 'No flexibility']?.map((item) => (
                    <li key={item} className="flex items-center gap-2 text-xs sm:text-sm text-muted-foreground">
                      <span className="w-1.5 h-1.5 rounded-full bg-muted flex-shrink-0" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
              {/* Our experience */}
              <div className="rounded-2xl p-4 sm:p-5" style={{ border: '1px solid rgba(124,58,237,0.4)', background: 'rgba(124,58,237,0.08)' }}>
                <p className="text-xs uppercase tracking-widest mb-3 sm:mb-4 font-semibold" style={{ color: '#A3E635' }}>Hidden Road Tours</p>
                <ul className="space-y-2">
                  {['Small group', 'Flexible pace', 'Personal', 'Local stories', 'Real access']?.map((item) => (
                    <li key={item} className="flex items-center gap-2 text-xs sm:text-sm text-foreground">
                      <span className="w-1.5 h-1.5 rounded-full bg-lime flex-shrink-0" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="flex items-start gap-3 rounded-2xl p-4 sm:p-5" style={{ background: 'rgba(124,58,237,0.08)', border: '1px solid rgba(124,58,237,0.2)' }}>
              <span className="text-xl sm:text-2xl flex-shrink-0">💬</span>
              <p className="text-foreground/70 text-sm italic leading-relaxed">
                &ldquo;We&apos;d rather host ten people exceptionally well than rush a hundred people through the same itinerary.&rdquo;
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}