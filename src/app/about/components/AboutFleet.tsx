import React from 'react';

const fleetFeatures = [
  { emoji: '🛵', title: 'Company-owned fleet', desc: 'Every vehicle is owned and maintained by Hidden Road Tours. We do not use third-party operators.' },
  { emoji: '🔧', title: 'Regular maintenance', desc: 'Our fleet is inspected and serviced regularly to our own standards.' },
  { emoji: '⛑️', title: 'Helmets provided', desc: 'Helmets are provided for all guests on all experiences, without exception.' },
  { emoji: '🧼', title: 'Cleanliness', desc: 'Vehicles are cleaned before every experience. Guests should expect a well-maintained ride.' },
];

export default function AboutFleet() {
  return (
    <section className="bg-cream-dark py-14 sm:py-16 md:py-20 px-4 sm:px-6 lg:px-8 border-y border-border">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-10 sm:mb-12 animate-on-scroll">
          <span className="inline-block text-xs font-semibold uppercase tracking-widest text-muted border border-border rounded-full px-3 py-1 mb-4">
            Our Fleet
          </span>
          <h2 className="font-fraunces text-2xl sm:text-3xl md:text-4xl text-foreground font-medium">
            Our ride.
            <span className="italic text-primary"> Your adventure.</span>
          </h2>
          <p className="text-muted text-sm sm:text-base mt-3 sm:mt-4 max-w-lg mx-auto">
            Every experience is operated using our own maintained fleet and trained hosts. We don&apos;t leave your experience to chance.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 sm:gap-5">
          {fleetFeatures?.map((f, i) => (
            <div
              key={f?.title}
              className="bg-card border border-border rounded-2xl p-4 sm:p-6 animate-on-scroll card-hover"
              style={{ transitionDelay: `${i * 80}ms` }}
            >
              <span className="text-2xl sm:text-3xl block mb-3 sm:mb-4">{f?.emoji}</span>
              <h3 className="font-fraunces text-base sm:text-lg text-foreground font-medium mb-1.5 sm:mb-2">{f?.title}</h3>
              <p className="text-muted text-xs sm:text-sm leading-relaxed">{f?.desc}</p>
            </div>
          ))}
        </div>

        <div className="mt-6 sm:mt-8 bg-sand/8 border border-sand/20 rounded-2xl p-4 sm:p-5 animate-on-scroll">
          <p className="text-xs sm:text-sm text-foreground/65 text-center">
            <span className="font-semibold text-foreground">Our fleet. Our hosts. Our experience.</span> Hidden Road Tours is a vertically operated boutique company. We control every part of your experience.
          </p>
        </div>
      </div>
    </section>
  );
}