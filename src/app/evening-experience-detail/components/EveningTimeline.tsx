import React from 'react';

const timeline = [
  {
    num: '01',
    time: '3:30 PM',
    title: 'Golden Hour',
    desc: 'Travel toward the coast and position yourself to watch the sunset over the Arabian Sea. Your host knows exactly where to be and when.',
    emoji: '🌅',
  },
  {
    num: '02',
    time: '4:30 PM',
    title: 'Beach Football',
    desc: 'Experience Kerala\'s beach football culture. Watch a local game and, where the moment is right, join in with local players for a casual kickabout.',
    emoji: '⚽',
  },
  {
    num: '03',
    time: '5:45 PM',
    title: 'Local Life',
    desc: 'Ride into a neighborhood that tourists rarely visit. Your host introduces you to the streets, the people and the everyday rhythms of Alleppey life.',
    emoji: '🛵',
  },
  {
    num: '04',
    time: '6:30 PM',
    title: 'History',
    desc: 'Visit a significant historical or cultural site and hear its local story — told by someone who grew up with it, not from a guidebook.',
    emoji: '🏛️',
  },
  {
    num: '05',
    time: '7:30 PM',
    title: 'Private Local Dining',
    desc: 'Finish the evening with an authentic Kerala dinner in a carefully selected local setting. Simple, real and memorable.',
    emoji: '🍽️',
  },
];

export default function EveningTimeline() {
  return (
    <div className="animate-on-scroll">
      <h2 className="font-fraunces text-2xl md:text-3xl text-foreground font-medium mb-8">
        What You&apos;ll Experience
      </h2>
      <div className="relative">
        <div className="absolute left-5 top-6 bottom-6 w-px bg-gradient-to-b from-sand via-border to-transparent" />
        <div className="space-y-8">
          {timeline?.map((step, i) => (
            <div key={step?.num} className="flex gap-6 animate-on-scroll" style={{ transitionDelay: `${i * 100}ms` }}>
              <div className="flex-shrink-0 w-10 h-10 rounded-full bg-primary border-2 border-sand flex items-center justify-center z-10 shadow-sm">
                <span className="text-lg">{step?.emoji}</span>
              </div>
              <div className="flex-1 pb-2">
                <div className="flex items-center gap-3 mb-2">
                  <span className="text-xs font-semibold text-sand uppercase tracking-widest">{step?.num}</span>
                  <span className="text-xs text-muted">{step?.time}</span>
                </div>
                <h3 className="font-fraunces text-xl text-foreground font-medium mb-2">{step?.title}</h3>
                <p className="text-muted text-sm leading-relaxed">{step?.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}