import React from 'react';
import Image from 'next/image';
import type { SessionConfig } from '@/lib/sessions/types';
import { formatTime } from '@/lib/sessions/formatters';

interface EveningHeroProps {
  session: SessionConfig | null;
}

export default function EveningHero({ session }: EveningHeroProps) {
  const timeRange = session
    ? `${formatTime(session.startTime)} – ${formatTime(session.endTime)}`
    : null;

  const capacityLabel = session ? `Max ${session.capacity} guests` : 'Max 10 guests';

  return (
    <section className="relative w-full overflow-hidden rounded-b-5xl" style={{ height: 'clamp(320px, 60vh, 560px)' }}>
      <Image
        src="https://images.unsplash.com/photo-1635177570594-1a72505273b3"
        alt="Kerala beach at golden sunset — dramatic orange sky over Alleppey coast, silhouettes of coconut palms, fishermen on wet sand"
        fill
        priority
        className="object-cover"
        sizes="100vw"
        quality={80}
      />
      {/* Strong dark overlay for text legibility */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/88 via-black/40 to-black/30" />
      <div className="absolute inset-0 hero-grain pointer-events-none" />

      <div className="absolute bottom-0 left-0 right-0 px-4 sm:px-8 md:px-12 pb-8 sm:pb-10 pt-20 sm:pt-24">
        <div className="max-w-7xl mx-auto">
          <span className="inline-block text-xs font-semibold uppercase tracking-widest text-white/80 border border-white/30 rounded-full px-3 py-1 mb-3 sm:mb-4 bg-white/10 backdrop-blur-sm">
            🌴 Experience 02
          </span>
          <h1 className="font-fraunces text-3xl sm:text-4xl md:text-5xl lg:text-6xl text-white font-medium leading-tight mb-2 sm:mb-3 drop-shadow-lg">
            Alleppey After Hours
          </h1>
          <p className="text-white/75 text-base sm:text-lg italic font-fraunces drop-shadow">
            When the day slows down, Alleppey comes alive.
          </p>
          <div className="flex flex-wrap gap-2 sm:gap-4 mt-4 sm:mt-5">
            {timeRange ? (
              <span className="text-xs text-white/80 bg-white/15 backdrop-blur-sm rounded-full px-3 py-1.5 border border-white/20">
                ⏱ {timeRange}
              </span>
            ) : (
              <span className="text-xs text-white/60 bg-white/10 backdrop-blur-sm rounded-full px-3 py-1.5 border border-white/20">
                ⏱ Time unavailable
              </span>
            )}
            <span className="text-xs text-white/80 bg-white/15 backdrop-blur-sm rounded-full px-3 py-1.5 border border-white/20">
              👥 {capacityLabel}
            </span>
            <span className="text-xs text-white/80 bg-white/15 backdrop-blur-sm rounded-full px-3 py-1.5 border border-white/20">
              🛵 Company fleet
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}