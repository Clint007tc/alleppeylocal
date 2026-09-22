import React from 'react';

const steps = [
  {
    num: '01',
    title: 'Choose',
    desc: 'Morning or Evening. Pick the experience that fits your day.',
    icon: '🌅',
    color: '#A3E635',
  },
  {
    num: '02',
    title: 'Meet',
    desc: 'Meet your local host at the agreed pickup or meeting point.',
    icon: '🤝',
    color: '#7C3AED',
  },
  {
    num: '03',
    title: 'Experience',
    desc: 'Ride, explore, eat and connect with real Alleppey.',
    icon: '🛵',
    color: '#EC4899',
  },
  {
    num: '04',
    title: 'Remember',
    desc: 'Leave with stories and photographs, not another checklist.',
    icon: '📸',
    color: '#38BDF8',
  },
];

export default function HowItWorksSection() {
  return (
    <section className="bg-card py-14 sm:py-16 md:py-20 px-4 sm:px-6 lg:px-8 border-y border-border">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-10 sm:mb-12 animate-on-scroll">
          <span className="inline-block text-xs font-semibold uppercase tracking-widest text-lime border border-lime/30 rounded-full px-3 py-1 mb-4">
            Simple Process
          </span>
          <h2 className="font-fraunces text-2xl sm:text-3xl md:text-4xl text-foreground font-medium">
            How it works
          </h2>
        </div>

        <div className="relative">
          {/* Connecting line (desktop) */}
          <div className="hidden md:block absolute top-10 left-0 right-0 h-px" style={{ background: 'linear-gradient(to right, transparent, #7C3AED, #EC4899, transparent)' }} />

          <div className="grid grid-cols-2 md:grid-cols-4 gap-5 sm:gap-6 md:gap-8">
            {steps?.map((step, i) => (
              <div
                key={step?.num}
                className="animate-on-scroll text-center"
                style={{ transitionDelay: `${i * 100}ms` }}
              >
                {/* Circle */}
                <div className="relative z-10 w-16 sm:w-20 h-16 sm:h-20 mx-auto bg-background border border-border rounded-full flex items-center justify-center mb-4 sm:mb-5 shadow-sm transition-all duration-300 hover:scale-110" style={{ boxShadow: `0 0 20px ${step?.color}30` }}>
                  <span className="text-xl sm:text-2xl">{step?.icon}</span>
                </div>
                <p className="text-xs font-semibold uppercase tracking-widest mb-1.5 sm:mb-2" style={{ color: step?.color }}>{step?.num}</p>
                <h3 className="font-fraunces text-lg sm:text-xl text-foreground font-medium mb-1.5 sm:mb-2">{step?.title}</h3>
                <p className="text-muted-foreground text-xs sm:text-sm leading-relaxed">{step?.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}