import React from 'react';

const partners = [
  { emoji: '🎣', label: 'Local fishermen', description: 'We work with fishing families who share their morning routines with our guests' },
  { emoji: '🌾', label: 'Paddy farmers', description: 'Kuttanad farmers who open their fields and share their knowledge' },
  { emoji: '🥥', label: 'Toddy tappers', description: 'Traditional craftspeople keeping a centuries-old practice alive' },
  { emoji: '👨‍🍳', label: 'Local food providers', description: 'Home cooks and small restaurants — not hotel kitchens' },
  { emoji: '🏪', label: 'Small businesses', description: 'Local shops, artisans and service providers in the community' },
  { emoji: '🤝', label: 'Community partners', description: 'Families and individuals who make each experience authentic' },
];

export default function AboutImpact() {
  return (
    <section className="py-16 md:py-24 px-4 sm:px-6 lg:px-8 relative overflow-hidden" style={{ background: 'linear-gradient(135deg, #7C3AED 0%, #6D28D9 50%, #EC4899 100%)' }}>
      <div className="absolute inset-0 hero-grain pointer-events-none" />
      <div className="absolute top-0 right-0 w-80 h-80 blob-sand pointer-events-none opacity-30" />
      <div className="max-w-7xl mx-auto relative z-10">
        <div className="animate-on-scroll mb-12">
          <span className="inline-block text-xs font-semibold uppercase tracking-widest text-lime border border-lime/40 rounded-full px-3 py-1 mb-4">
            Travel That Gives Back
          </span>
          <div className="grid lg:grid-cols-2 gap-8 items-end">
            <h2 className="font-fraunces text-3xl md:text-4xl text-white font-medium leading-tight">
              TRAVEL THAT
              <br />
              <span className="italic text-lime">GIVES BACK.</span>
            </h2>
            <p className="text-white/65 text-base leading-relaxed">
              Hidden Road Tours is designed to keep more tourism value within the local community. When you book with us, your money goes directly to the people who make the experience possible.
            </p>
          </div>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 animate-on-scroll mb-8">
          {partners?.map((p) => (
            <div key={p?.label} className="bg-white/8 border border-white/15 rounded-2xl p-5 hover:bg-white/12 transition-colors backdrop-blur-sm">
              <span className="text-2xl mb-3 block">{p?.emoji}</span>
              <p className="text-white font-semibold text-sm mb-1.5">{p?.label}</p>
              <p className="text-white/50 text-xs leading-relaxed">{p?.description}</p>
            </div>
          ))}
        </div>

        <div className="bg-white/8 border border-white/15 rounded-2xl p-6 animate-on-scroll">
          <p className="text-white/60 text-sm text-center leading-relaxed">
            We will share measurable impact data as our operations grow. We believe in transparency over marketing claims — no exaggerated sustainability statements, only specific and verifiable commitments.
          </p>
        </div>
      </div>
    </section>
  );
}