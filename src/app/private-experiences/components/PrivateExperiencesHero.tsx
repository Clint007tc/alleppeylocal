import React from 'react';
import Image from 'next/image';

export default function PrivateExperiencesHero() {
  return (
    <section className="relative w-full overflow-hidden" style={{ height: 'clamp(320px, 65vh, 580px)' }}>
      <Image
        src="https://img.rocket.new/generatedImages/rocket_gen_img_1aa5e2a73-1772252920251.png"
        alt="Serene Alleppey backwaters at golden hour — calm Kerala waterways with coconut palms, traditional wooden boats gliding through still water"
        fill
        priority
        className="object-cover"
        sizes="100vw"
        quality={80}
      />
      {/* Strong dark overlay for text legibility */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/45 to-black/35" />
      <div className="absolute inset-0 hero-grain pointer-events-none" />

      <div className="absolute bottom-0 left-0 right-0 px-4 sm:px-8 md:px-12 pb-10 sm:pb-14 pt-20">
        <div className="max-w-7xl mx-auto">
          <span className="inline-block text-xs font-semibold uppercase tracking-widest text-white/80 border border-white/30 rounded-full px-3 py-1 mb-4 bg-white/10 backdrop-blur-sm">
            ✦ Private &amp; Bespoke
          </span>
          <h1 className="font-fraunces text-3xl sm:text-4xl md:text-5xl lg:text-6xl text-white font-medium leading-tight mb-3 max-w-3xl drop-shadow-lg">
            Your Alleppey,<br />
            <span className="italic" style={{ color: '#A3E635' }}>written around you</span>
          </h1>
          <p className="text-white/75 text-base sm:text-lg max-w-xl leading-relaxed drop-shadow">
            Beyond our morning and evening routes — entirely private, entirely yours. Couples, families, photographers, and celebrants welcome.
          </p>
        </div>
      </div>
    </section>
  );
}