import React from 'react';
import AppImage from '@/components/ui/AppImage';

// Featured experiences — only two shown in the main grid.
// Family Experience and Photography Tour remain available as custom/private options.
const featuredExperiences = [
  {
    id: 'couple',
    category: 'Romantic Escape',
    headline: 'Just the Two of You',
    description: 'A private sunrise on the backwaters, a floating breakfast, and an afternoon in the paddy fields — no other guests, no shared boats.',
    highlights: [
      'Private boat, no shared groups',
      'Sunrise or sunset timing',
      'Floating breakfast or dinner',
    ],
    image: "/assets/images/kerala_couple_backwaters_sunrise.png",
    alt: 'Couple sitting together on a small traditional wooden Kerala boat gliding through calm backwater channels at sunrise, soft golden mist, lush green palms',
    objectPosition: 'center center',
    cta: 'Plan This Experience',
  },
  {
    id: 'celebration',
    category: 'Special Occasion',
    headline: 'Celebration Experience',
    description: 'Mark the moment on the water. Decorated boat, curated local food, live music, and a private sunset — we handle every detail.',
    highlights: [
      'Custom boat decoration',
      'Local musicians available',
      'Curated Kerala feast',
    ],
    image: "/assets/images/kerala_celebration_decorated_boat.png",
    alt: 'Traditional Kerala boat beautifully decorated with marigold flowers and banana leaves on the backwaters at golden hour evening light',
    objectPosition: 'center 40%',
    cta: 'Plan This Experience',
  },
];

export default function PrivateExperienceTypes() {
  return (
    <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-28">
      {/* Section Introduction */}
      <div className="mb-14 sm:mb-20 animate-on-scroll">
        <p className="text-xs font-semibold uppercase tracking-widest text-sand mb-4">Private Experiences</p>
        <h2 className="font-fraunces text-3xl sm:text-4xl lg:text-5xl text-foreground font-medium max-w-xl leading-tight">
          Made around your occasion.
        </h2>
        <p className="text-muted mt-4 text-base max-w-md leading-relaxed">
          A few carefully chosen ways we can create something entirely private for you.
        </p>
      </div>

      {/* 2-Column Card Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
        {featuredExperiences?.map((exp, i) => (
          <div
            key={exp?.id}
            className="group relative overflow-hidden rounded-2xl animate-on-scroll"
            style={{ animationDelay: `${i * 100}ms`, minHeight: '520px' }}
          >
            {/* Background Image */}
            <div className="absolute inset-0">
              <AppImage
                src={exp?.image}
                alt={exp?.alt}
                fill
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-103"
                style={{ objectPosition: exp?.objectPosition }}
                sizes="(max-width: 768px) 100vw, 50vw"
              />
              {/* Strong dark gradient for text readability */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/40 to-black/10" />
            </div>

            {/* Card Content */}
            <div className="relative h-full flex flex-col justify-end p-7 sm:p-9" style={{ minHeight: '520px' }}>
              {/* Category Label */}
              <p className="text-sand text-xs font-semibold uppercase tracking-widest mb-3">
                {exp?.category}
              </p>

              {/* Headline */}
              <h3 className="font-fraunces text-2xl sm:text-3xl text-white font-medium leading-tight mb-4">
                {exp?.headline}
              </h3>

              {/* Description */}
              <p className="text-white/80 text-sm sm:text-base leading-relaxed mb-5 max-w-sm">
                {exp?.description}
              </p>

              {/* Bullet Points */}
              <ul className="space-y-2 mb-7">
                {exp?.highlights?.map((h) => (
                  <li key={h} className="flex items-center gap-2.5 text-sm text-white/70">
                    <span className="w-1.5 h-1.5 rounded-full bg-sand flex-shrink-0" />
                    {h}
                  </li>
                ))}
              </ul>

              {/* CTA */}
              <a
                href="#private-request"
                className="inline-flex items-center gap-2 self-start text-sm font-semibold text-white border border-white/30 rounded-full px-5 py-2.5 hover:bg-white/10 transition-colors duration-200"
              >
                {exp?.cta}
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M17 8l4 4m0 0l-4 4m4-4H3" />
                </svg>
              </a>
            </div>
          </div>
        ))}
      </div>

      {/* Footer note */}
      <div className="mt-14 sm:mt-16 flex items-center gap-4 animate-on-scroll">
        <div className="flex-1 h-px bg-border" />
        <p className="text-xs text-muted text-center px-3 max-w-xs">
          All private experiences are fully custom — duration, route, and inclusions are built around your request.
        </p>
        <div className="flex-1 h-px bg-border" />
      </div>
    </section>
  );
}