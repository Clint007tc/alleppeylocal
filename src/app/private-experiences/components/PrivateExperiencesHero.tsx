'use client';

import React from 'react';
import Image from 'next/image';

export default function PrivateExperiencesHero() {
  return (
    <section
      className="relative w-full overflow-hidden"
      style={{ minHeight: 'clamp(420px, 72vh, 680px)' }}
      aria-label="Private Experiences — Kerala backwater country"
    >
      {/* ── TWO-PHOTO EDITORIAL COMPOSITION ── */}

      {/* DESKTOP: side-by-side split */}
      <div className="hidden md:flex absolute inset-0">
        {/* LEFT — Church by the water (uploaded asset) */}
        <div className="relative w-[58%] h-full overflow-hidden">
          <Image
            src="/assets/images/image-1790327609240.png"
            alt="Historic Kerala church beside the backwaters — a real Alappuzha landmark reflected in still water at dusk"
            fill
            priority
            className="object-cover object-center"
            sizes="(min-width: 768px) 58vw, 100vw"
            quality={80}
          />
          {/* Subtle right-edge fade to blend panels */}
          <div className="absolute inset-y-0 right-0 w-32 bg-gradient-to-r from-transparent to-black/60 z-10" />
          {/* Top vignette */}
          <div className="absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-black/40 to-transparent z-10" />
        </div>

        {/* RIGHT — Kuttanad backwater landscape */}
        <div className="relative w-[42%] h-full overflow-hidden">
          <Image
            src="/assets/images/kuttanad_hero.png"
            alt="Kuttanad backwater landscape — Kerala's paddy fields and waterways stretching to the horizon"
            fill
            priority
            className="object-cover object-center"
            sizes="(min-width: 768px) 42vw, 100vw"
            quality={80}
          />
          {/* Left-edge fade to blend panels */}
          <div className="absolute inset-y-0 left-0 w-32 bg-gradient-to-l from-transparent to-black/60 z-10" />
          {/* Top vignette */}
          <div className="absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-black/40 to-transparent z-10" />
        </div>
      </div>

      {/* MOBILE: stacked composition — church top, landscape bottom */}
      <div className="flex md:hidden absolute inset-0 flex-col">
        {/* Top — Church photograph */}
        <div className="relative h-[55%] w-full overflow-hidden">
          <Image
            src="/assets/images/image-1790327609240.png"
            alt="Historic Kerala church beside the backwaters — a real Alappuzha landmark"
            fill
            priority
            className="object-cover object-center"
            sizes="100vw"
            quality={80}
          />
          <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/70 to-transparent z-10" />
        </div>
        {/* Bottom — Kuttanad landscape */}
        <div className="relative h-[45%] w-full overflow-hidden">
          <Image
            src="/assets/images/kuttanad_hero.png"
            alt="Kuttanad backwater landscape — Kerala's paddy fields and waterways"
            fill
            className="object-cover object-center"
            sizes="100vw"
            quality={80}
          />
          <div className="absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-black/70 to-transparent z-10" />
        </div>
      </div>

      {/* ── UNIFIED DARK OVERLAY for text legibility ── */}
      {/* Desktop: gradient from left (text zone) fading right */}
      <div className="hidden md:block absolute inset-0 bg-gradient-to-r from-black/80 via-black/50 to-black/20 z-20" />
      {/* Bottom gradient on all sizes */}
      <div className="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-black/85 via-black/30 to-transparent z-20" />
      {/* Grain texture */}
      <div className="absolute inset-0 hero-grain pointer-events-none z-20" />

      {/* ── CAPTION LABELS — subtle geographic anchors ── */}
      {/* Desktop only: label the right panel */}
      <div className="hidden md:block absolute bottom-8 right-6 z-30 text-right">
        <span className="text-white/40 text-[10px] uppercase tracking-widest font-medium">
          Kerala's backwater country
        </span>
      </div>

      {/* ── TEXT CONTENT ── */}
      <div className="absolute inset-0 z-30 flex items-end">
        <div className="w-full px-4 sm:px-8 md:px-12 pb-10 sm:pb-14 pt-20">
          <div className="max-w-7xl mx-auto">
            {/* Eyebrow */}
            <span className="inline-block text-xs font-semibold uppercase tracking-widest text-white/80 border border-white/30 rounded-full px-3 py-1 mb-4 bg-white/10 backdrop-blur-sm">
              ✦ Private &amp; Bespoke
            </span>

            {/* Headline */}
            <h1 className="font-fraunces text-3xl sm:text-4xl md:text-5xl lg:text-6xl text-white font-medium leading-tight mb-3 max-w-2xl drop-shadow-lg">
              Your Alleppey,<br />
              <span className="italic" style={{ color: '#A3E635' }}>written around you</span>
            </h1>

            {/* Sub-headline */}
            <p className="text-white/75 text-base sm:text-lg max-w-xl leading-relaxed drop-shadow mb-5">
              Beyond the standard route — into the real Kerala. Backwaters, landmarks, local life. Entirely private, entirely yours.
            </p>

            {/* Visual story tags */}
            <div className="flex flex-wrap gap-2">
              {['Kuttanad Backwaters', 'Kerala Landmarks', 'Local Life', 'Cultural Depth']?.map((tag) => (
                <span
                  key={tag}
                  className="text-[11px] uppercase tracking-wider text-white/60 border border-white/20 rounded-full px-3 py-1 bg-white/5 backdrop-blur-sm"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}