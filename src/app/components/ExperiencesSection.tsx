import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import Icon from '@/components/ui/AppIcon';
import type { SessionConfig } from '@/lib/sessions/types';
import { formatTime, formatPrice } from '@/lib/sessions/formatters';

interface ExperiencesSectionProps {
  morningSession: SessionConfig | null;
  eveningSession: SessionConfig | null;
}

export default function ExperiencesSection({ morningSession, eveningSession }: ExperiencesSectionProps) {
  const experiences = [
    {
      id: 'morning',
      session: morningSession,
      number: '01',
      title: 'ALLEPPEY BEFORE THE WORLD WAKES UP',
      tagline: 'Morning Experience',
      description: 'Start your day as Alleppey wakes up. Watch the sunrise over the backwaters, meet local fishermen, see traditional toddy tapping, ride through the paddy fields of Kuttanad and finish with an authentic private Kerala breakfast.',
      href: '/morning-experience-detail',
      image: "https://images.unsplash.com/photo-1664368002915-a19c19a2956b",
      imageAlt: 'Alleppey backwaters at sunrise — golden light on calm Kerala waterways, coconut palms and traditional wooden fishing boats',
      highlights: ['Sunrise over backwaters', 'Toddy tapping', 'Local fishermen', 'Kuttanad paddy fields', 'Kerala breakfast'],
      cta: 'DISCOVER THE MORNING',
      emoji: '🌅',
      accentColor: '#A3E635',
      accentBg: 'rgba(163,230,53,0.1)',
      accentBorder: 'rgba(163,230,53,0.2)',
    },
    {
      id: 'evening',
      session: eveningSession,
      number: '02',
      title: 'ALLEPPEY AFTER HOURS',
      tagline: 'Evening Experience',
      description: 'Leave the usual sightseeing behind and spend an evening experiencing Alleppey through the people, food, beaches and stories that make the town unique. When the day slows down, Alleppey comes alive.',
      href: '/evening-experience-detail',
      image: "https://images.unsplash.com/photo-1676817401318-19fe4b2ca8c4",
      imageAlt: 'Kerala beach at golden sunset — dramatic orange sky over Alleppey coast, silhouettes of coconut palms, fishermen pulling nets on wet sand',
      highlights: ['Golden hour coast', 'Beach football', 'Village exploration', 'Local history', 'Private dinner'],
      cta: 'DISCOVER THE EVENING',
      emoji: '🌴',
      accentColor: '#EC4899',
      accentBg: 'rgba(236,72,153,0.1)',
      accentBorder: 'rgba(236,72,153,0.2)',
    },
  ];

  return (
    <section id="experiences" className="bg-background py-16 sm:py-20 md:py-28 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-10 sm:mb-14 animate-on-scroll gap-4">
          <div>
            <span className="inline-block text-xs font-semibold uppercase tracking-widest text-lime border border-lime/30 rounded-full px-3 py-1 mb-4">
              Two Flagship Experiences
            </span>
            <h2 className="font-fraunces text-section-lg text-foreground leading-tight">
              Choose your
              <br />
              <span className="italic genz-text-gradient">Alleppey.</span>
            </h2>
          </div>
          <p className="text-muted-foreground text-sm max-w-xs leading-relaxed">
            Morning or evening. Each limited to 10 guests. Together, never more than 20 per day.
          </p>
        </div>

        {/* Experience Cards */}
        <div className="grid sm:grid-cols-2 gap-5 sm:gap-6 md:gap-8">
          {experiences?.map((exp, i) => {
            const session = exp.session;
            const timeRange = session
              ? `${formatTime(session.startTime)} – ${formatTime(session.endTime)}`
              : null;
            const capacityLabel = session ? `Maximum ${session.capacity} guests` : 'Maximum 10 guests';
            const priceLabel = session ? `${formatPrice(session.price, session.currency)} / guest` : null;
            const isActive = session ? session.active : true;

            return (
              <div
                key={exp?.id}
                className="group animate-on-scroll card-hover"
                style={{ transitionDelay: `${i * 120}ms` }}>
                <div className="relative overflow-hidden rounded-3xl bg-card border border-border shadow-sm flex flex-col h-full">
                  {/* Image */}
                  <div className="relative overflow-hidden" style={{ aspectRatio: '16/9' }}>
                    <Image
                      src={exp?.image}
                      alt={exp?.imageAlt}
                      fill
                      className="object-cover transition-transform duration-700 group-hover:scale-105"
                      sizes="(max-width: 640px) 100vw, 50vw"
                      loading="lazy"
                    />
                    {/* Gradient */}
                    <div className="absolute inset-0 bg-gradient-to-t from-background/80 via-transparent to-transparent" />
                    {/* Number badge */}
                    <div className="absolute top-4 sm:top-5 left-4 sm:left-5 bg-background/80 text-foreground text-xs font-semibold px-3 py-1.5 rounded-full backdrop-blur-sm border border-border">
                      {exp?.emoji} {exp?.number}
                    </div>
                    {/* Time + capacity badge */}
                    <div className="absolute bottom-4 sm:bottom-5 left-4 sm:left-5">
                      {timeRange ? (
                        <p className="text-foreground/70 text-xs mb-0.5 drop-shadow">{timeRange}</p>
                      ) : (
                        <p className="text-foreground/40 text-xs mb-0.5 drop-shadow">Time unavailable</p>
                      )}
                      <p className="text-foreground text-sm font-medium drop-shadow">{capacityLabel}</p>
                    </div>
                  </div>

                  {/* Content */}
                  <div className="p-5 sm:p-7 flex flex-col flex-1">
                    <p className="text-xs font-semibold uppercase tracking-widest mb-2" style={{ color: exp?.accentColor }}>{exp?.tagline}</p>
                    <h3 className="font-fraunces text-lg sm:text-xl md:text-2xl text-foreground font-medium mb-3 leading-tight">
                      {exp?.title}
                    </h3>
                    <p className="text-muted-foreground text-sm leading-relaxed mb-5 sm:mb-6 flex-1">
                      {exp?.description}
                    </p>

                    {/* Price */}
                    {priceLabel && (
                      <p className="text-sm font-semibold text-foreground mb-3" style={{ color: exp?.accentColor }}>
                        {priceLabel}
                      </p>
                    )}

                    {/* Highlights */}
                    <div className="flex flex-wrap gap-1.5 sm:gap-2 mb-5 sm:mb-7">
                      {exp?.highlights?.map((h) =>
                        <span key={h} className="text-xs rounded-full px-2.5 sm:px-3 py-1 border" style={{ color: exp?.accentColor, backgroundColor: exp?.accentBg, borderColor: exp?.accentBorder }}>
                          {h}
                        </span>
                      )}
                    </div>

                    {isActive ? (
                      <Link
                        href={exp?.href}
                        className="flex items-center justify-between rounded-2xl px-5 sm:px-6 py-3.5 sm:py-4 group/btn transition-all duration-300 text-white"
                        style={{ background: 'linear-gradient(135deg, #7C3AED, #EC4899)' }}>
                        <span className="font-semibold text-xs tracking-wide">
                          {exp?.cta}
                        </span>
                        <span className="w-7 sm:w-8 h-7 sm:h-8 rounded-full bg-white/15 flex items-center justify-center group-hover/btn:bg-white/25 transition-all duration-300">
                          <Icon name="ArrowRightIcon" size={15} />
                        </span>
                      </Link>
                    ) : (
                      <div className="flex items-center justify-center rounded-2xl px-5 sm:px-6 py-3.5 sm:py-4 bg-foreground/10 border border-border">
                        <span className="font-semibold text-xs tracking-wide text-muted-foreground">
                          Currently Unavailable
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
