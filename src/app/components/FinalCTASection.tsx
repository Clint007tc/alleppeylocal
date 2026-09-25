import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { FaWhatsapp } from 'react-icons/fa';

export default function FinalCTASection() {
  return (
    <section className="relative overflow-hidden min-h-[65vh] sm:min-h-[70vh] flex items-center">
      {/* Background — Alleppey backwaters at sunset */}
      <Image
        src="https://images.unsplash.com/photo-1630380760875-741991e3021c"
        alt="Alleppey backwaters at sunset — dramatic golden sky reflected in still Kerala waterways, silhouettes of coconut palms and fishing boats"
        fill
        className="absolute inset-0 object-cover"
        sizes="100vw"
        loading="lazy"
      />
      <div className="absolute inset-0 bg-gradient-to-b from-background/92 via-background/75 to-background/97" />
      <div className="absolute inset-0 hero-grain pointer-events-none" />
      {/* Colour blobs */}
      <div className="absolute top-10 left-10 w-80 h-80 blob-green pointer-events-none opacity-40" />
      <div className="absolute bottom-10 right-10 w-72 h-72 blob-pink pointer-events-none opacity-35" />

      <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center py-16 sm:py-20">
        <span className="inline-block text-xs font-semibold uppercase tracking-widest text-lime border border-lime/30 rounded-full px-3 py-1 mb-6">
          Hidden Road Tours
        </span>
        <h2 className="font-fraunces text-hero-xl text-foreground font-medium mb-4 leading-[0.95]">
          I&apos;ve seen Alleppey before.
          <br />
          <span className="italic genz-text-gradient">But not like this.</span>
        </h2>
        <p className="text-foreground/65 text-sm sm:text-base md:text-lg mb-8 sm:mb-10 max-w-lg mx-auto leading-relaxed">
          Take the road less travelled. Meet the people, taste the food and discover the everyday life behind the postcard.
        </p>

        <div className="flex flex-col xs:flex-row sm:flex-row gap-3 sm:gap-4 justify-center mb-7 sm:mb-8">
          <Link
            href="/morning-experience-detail"
            className="relative overflow-hidden text-white font-semibold px-7 sm:px-8 py-3.5 sm:py-4 rounded-full text-sm transition-all duration-300 hover:scale-105 tracking-wide shadow-lg"
            style={{ background: 'linear-gradient(135deg, #7C3AED, #EC4899)' }}>
            <span className="relative z-10">EXPLORE THE EXPERIENCES</span>
            <div className="absolute inset-0 shimmer-btn" />
          </Link>
          <a
            href="https://wa.me/919774412301?text=Hi, I'd like to know more about Hidden Road Tours"
            target="_blank"
            rel="noopener noreferrer"
            className="border border-foreground/25 text-foreground font-medium px-7 sm:px-8 py-3.5 sm:py-4 rounded-full text-sm transition-all duration-300 hover:bg-foreground/8 hover:border-foreground/40 flex items-center justify-center gap-2">
            <FaWhatsapp size={18} className="text-lime" aria-hidden="true" />
            Chat on WhatsApp
          </a>
        </div>

        <div className="inline-flex items-center gap-2 text-xs text-foreground/50">
          <span className="w-1.5 h-1.5 rounded-full bg-lime" />
          Up to 10 guests per experience. Up to 20 per day.
        </div>
      </div>
    </section>
  );
}