import React from 'react';

const safetyItems = [
  {
    emoji: '👨‍🏫',
    title: 'Trained Hosts',
    desc: 'Our hosts are trained in customer service, route management and safety procedures before leading any experience.',
    color: '#A3E635',
  },
  {
    emoji: '🔧',
    title: 'Maintained Vehicles',
    desc: 'Our fleet is regularly inspected and maintained. Vehicles are not used if they do not meet our standards.',
    color: '#7C3AED',
  },
  {
    emoji: '⛑️',
    title: 'Safety Equipment',
    desc: 'Appropriate helmets and safety equipment are provided for all guests on all experiences.',
    color: '#EC4899',
  },
  {
    emoji: '👥',
    title: 'Small Groups',
    desc: 'Maximum 10 guests per experience. Small groups mean more attention, more flexibility and a safer environment.',
    color: '#38BDF8',
  },
  {
    emoji: '🌧️',
    title: 'Weather Aware',
    desc: 'Experiences may be modified or postponed when conditions make an activity unsafe. Guest safety is never compromised.',
    color: '#A3E635',
  },
  {
    emoji: '🚨',
    title: 'Emergency Procedures',
    desc: 'Clearly documented emergency and contingency procedures are in place. All hosts know what to do.',
    color: '#7C3AED',
  },
];

export default function AboutSafety() {
  return (
    <section className="bg-background py-16 md:py-20 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-12 animate-on-scroll">
          <span className="inline-block text-xs font-semibold uppercase tracking-widest text-lime border border-lime/30 rounded-full px-3 py-1 mb-4">
            Safety
          </span>
          <div className="grid lg:grid-cols-2 gap-6 items-end">
            <h2 className="font-fraunces text-3xl md:text-4xl text-foreground font-medium leading-tight">
              WE TAKE CARE
              <br />
              <span className="italic genz-text-gradient">OF THE DETAILS.</span>
            </h2>
            <p className="text-muted-foreground text-base leading-relaxed">
              Adventure and safety are not opposites. We take the details seriously so you can focus on the experience.
            </p>
          </div>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {safetyItems?.map((item, i) => (
            <div
              key={item?.title}
              className="bg-card border border-border rounded-2xl p-6 animate-on-scroll transition-all card-hover"
              style={{ transitionDelay: `${i * 80}ms`, borderColor: `${item?.color}20` }}
            >
              <span className="text-3xl block mb-4">{item?.emoji}</span>
              <h3 className="font-fraunces text-lg text-foreground font-medium mb-2">{item?.title}</h3>
              <p className="text-muted-foreground text-sm leading-relaxed">{item?.desc}</p>
            </div>
          ))}
        </div>

        <div className="mt-8 rounded-2xl p-5 animate-on-scroll" style={{ background: 'rgba(124,58,237,0.08)', border: '1px solid rgba(124,58,237,0.2)' }}>
          <p className="text-muted-foreground text-sm text-center leading-relaxed">
            We do not claim specific licenses, permits, certifications or insurance coverage beyond what we have actually obtained. We believe in honest communication over marketing language.
          </p>
        </div>
      </div>
    </section>
  );
}