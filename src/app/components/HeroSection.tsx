import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import Icon from '@/components/ui/AppIcon';
import type { SessionConfig } from '@/lib/sessions/types';
import { formatTime, formatPrice } from '@/lib/sessions/formatters';

interface HeroSectionProps {
  morningSession: SessionConfig | null;
  eveningSession: SessionConfig | null;
}

export default function HeroSection({ morningSession, eveningSession }: HeroSectionProps) {
  const morningTimeRange =
    morningSession
      ? `${formatTime(morningSession.startTime)} – ${formatTime(morningSession.endTime)}`
      : null;

  const eveningTimeRange =
    eveningSession
      ? `${formatTime(eveningSession.startTime)} – ${formatTime(eveningSession.endTime)}`
      : null;

  const morningPrice = morningSession
    ? formatPrice(morningSession.price, morningSession.currency)
    : null;

  const eveningPrice = eveningSession
    ? formatPrice(eveningSession.price, eveningSession.currency)
    : null;

  return (
    <section className="relative w-full min-h-screen overflow-hidden bg-background rounded-bl-7xl md:rounded-bl-8xl">
      {/* Background Image — optimized, single responsive source */}
      <Image
        src="/assets/images/kuttanad_hero.png"
        alt="Kuttanad backwaters Kerala — emerald paddy fields with canals, traditional wooden boats on still water, coconut palms in golden morning light"
        fill
        priority
        className="absolute inset-0 object-cover opacity-45"
        sizes="100vw"
        quality={75}
      />

      {/* Gradient Overlay */}
      <div className="absolute inset-0 bg-gradient-to-b from-background/85 via-background/55 to-background/95" />

      {/* Animated gradient blobs */}
      <div className="absolute top-20 left-10 w-96 h-96 blob-green pointer-events-none opacity-60" />
      <div className="absolute top-40 right-10 w-80 h-80 blob-pink pointer-events-none opacity-50" />
      <div className="absolute bottom-20 left-1/3 w-72 h-72 blob-sand pointer-events-none opacity-40" />

      {/* Grain */}
      <div className="absolute inset-0 hero-grain pointer-events-none" />

      {/* Scan Line */}
      <div className="scan-line" style={{ top: 0 }} />

      {/* Navigation placeholder height */}
      <div className="relative z-10 flex flex-col min-h-screen">
        {/* Content */}
        <div className="flex-1 flex flex-col justify-end px-4 sm:px-8 md:px-12 lg:px-16 pb-14 sm:pb-16 md:pb-20 pt-28 sm:pt-32 max-w-7xl mx-auto w-full">
          {/* Eyebrow Badge */}
          <div className="mb-5 sm:mb-6 inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-lime/30 bg-lime/8 backdrop-blur-sm w-fit">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-lime opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-lime" />
            </span>
            <span className="text-xs uppercase tracking-widest text-lime/90 font-medium">
              Up to 10 guests per experience
            </span>
          </div>

          <div className="grid lg:grid-cols-2 gap-8 lg:gap-16 items-end">
            {/* Headline */}
            <div>
              <h1 className="font-fraunces font-medium text-foreground mb-5 sm:mb-6 text-hero-xl leading-[0.95]">
                <span className="text-highlight-dark">Alleppey,</span>
                <br />
                <span className="italic genz-text-gradient">like a local.</span>
              </h1>
              <p className="text-base sm:text-lg md:text-xl text-foreground/80 font-light leading-relaxed mb-2 max-w-lg">
                Take the road less travelled.
              </p>
              <p className="text-sm sm:text-base text-foreground/60 leading-relaxed mb-7 sm:mb-8 max-w-lg">
                Meet the people, taste the food and discover the everyday life behind the postcard.
              </p>

              <div className="flex flex-col xs:flex-row sm:flex-row gap-3 mb-7 sm:mb-8">
                <Link
                  href="/morning-experience-detail"
                  className="relative overflow-hidden text-white font-semibold px-6 sm:px-7 py-3.5 rounded-full text-sm transition-all duration-300 hover:scale-105 text-center group tracking-wide shadow-lg"
                  style={{ background: 'linear-gradient(135deg, #7C3AED, #EC4899)' }}>
                  <span className="relative z-10">EXPLORE THE EXPERIENCES</span>
                  <div className="absolute inset-0 shimmer-btn" />
                </Link>
                <Link
                  href="/about"
                  className="border border-foreground/25 text-foreground font-medium px-6 sm:px-7 py-3.5 rounded-full text-sm transition-all duration-300 hover:bg-foreground/8 hover:border-foreground/40 text-center flex items-center justify-center gap-2 tracking-wide backdrop-blur-sm">
                  <Icon name="UsersIcon" size={15} />
                  MEET YOUR HOSTS
                </Link>
              </div>

              {/* Trust Indicators */}
              <div className="flex flex-wrap gap-3 sm:gap-4">
                {['Local hosts', 'Small groups only', 'Authentic experiences', 'Safety first']?.map((item) =>
                  <div key={item} className="flex items-center gap-1.5 text-xs text-foreground/60">
                    <Icon name="CheckCircleIcon" size={13} className="text-lime" />
                    {item}
                  </div>
                )}
              </div>
            </div>

            {/* Floating Info Card */}
            <div className="hidden lg:block">
              <div className="bg-card/90 backdrop-blur-md border border-border rounded-3xl p-6 xl:p-7 max-w-xs ml-auto shadow-2xl" style={{ boxShadow: '0 20px 60px rgba(124,58,237,0.25)' }}>
                <p className="text-xs uppercase tracking-widest text-lime mb-4 font-semibold">Experiences</p>

                {morningSession === null && eveningSession === null ? (
                  <p className="text-sm text-muted-foreground text-center py-4">
                    Session information currently unavailable.
                  </p>
                ) : (
                  <div className="space-y-4">
                    {morningSession && morningSession.active && (
                      <div className="flex items-center justify-between border-b border-border pb-4">
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <span className="text-lg">🌅</span>
                            <span className="text-foreground font-semibold text-sm">Morning</span>
                          </div>
                          {morningTimeRange && (
                            <p className="text-foreground/40 text-xs">{morningTimeRange}</p>
                          )}
                          {morningPrice && (
                            <p className="text-foreground/60 text-xs mt-0.5">{morningPrice} / guest</p>
                          )}
                        </div>
                        <span className="text-foreground/60 text-xs font-medium bg-foreground/8 px-2.5 py-1 rounded-full border border-border">
                          Up to {morningSession.capacity} guests
                        </span>
                      </div>
                    )}
                    {eveningSession && eveningSession.active && (
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <span className="text-lg">🌴</span>
                            <span className="text-foreground font-semibold text-sm">Evening</span>
                          </div>
                          {eveningTimeRange && (
                            <p className="text-foreground/40 text-xs">{eveningTimeRange}</p>
                          )}
                          {eveningPrice && (
                            <p className="text-foreground/60 text-xs mt-0.5">{eveningPrice} / guest</p>
                          )}
                        </div>
                        <span className="text-foreground/60 text-xs font-medium bg-foreground/8 px-2.5 py-1 rounded-full border border-border">
                          Up to {eveningSession.capacity} guests
                        </span>
                      </div>
                    )}
                  </div>
                )}

                <Link
                  href="/morning-experience-detail"
                  className="mt-6 w-full text-white font-semibold text-sm py-3 rounded-xl flex items-center justify-center gap-2 transition-all hover:scale-105"
                  style={{ background: 'linear-gradient(135deg, #7C3AED, #EC4899)' }}>
                  Check Availability
                  <Icon name="ArrowRightIcon" size={14} />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}