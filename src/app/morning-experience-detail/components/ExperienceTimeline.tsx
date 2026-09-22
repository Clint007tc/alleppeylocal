import React from 'react';

const timeline = [
  {
    num: '01',
    time: '5:30 AM',
    title: 'Sunrise',
    desc: 'Watch the first light over Alleppey\'s waterways and village landscape. Your host picks you up and takes you to the best vantage point before the rest of the town wakes up.',
    emoji: '🌅',
  },
  {
    num: '02',
    time: '6:30 AM',
    title: 'Toddy Tapping',
    desc: 'Meet a local toddy tapper and observe the traditional process of collecting coconut toddy — one of Kerala\'s most distinctive and ancient practices.',
    emoji: '🥥',
  },
  {
    num: '03',
    time: '7:15 AM',
    title: 'Fishing',
    desc: 'Watch local fishermen cast traditional fishing nets and learn about the communities that depend on Alleppey\'s waterways for their livelihood.',
    emoji: '🎣',
  },
  {
    num: '04',
    time: '8:00 AM',
    title: 'Paddy Fields of Kuttanad',
    desc: 'Ride through the Kuttanad landscape and learn about farming in one of India\'s most distinctive agricultural regions — a place where fields sit below sea level.',
    emoji: '🌾',
  },
  {
    num: '05',
    time: '9:30 AM',
    title: 'Local Dining',
    desc: 'Share an authentic Kerala breakfast prepared by a local host. A meal you wouldn\'t find on a standard tourist itinerary.',
    emoji: '🍛',
  },
];

export default function ExperienceTimeline() {
  return (
    <div className="animate-on-scroll">
      <h2 className="font-fraunces text-2xl md:text-3xl text-foreground font-medium mb-8">
        What You&apos;ll Experience
      </h2>

      <div className="relative">
        {/* Vertical line */}
        <div className="absolute left-5 top-6 bottom-6 w-px bg-gradient-to-b from-sand via-border to-transparent" />

        <div className="space-y-8">
          {timeline?.map((step, i) => (
            <div key={step?.num} className="flex gap-6 animate-on-scroll" style={{ transitionDelay: `${i * 100}ms` }}>
              {/* Circle */}
              <div className="flex-shrink-0 w-10 h-10 rounded-full bg-primary border-2 border-sand flex items-center justify-center z-10 shadow-sm">
                <span className="text-lg">{step?.emoji}</span>
              </div>
              {/* Content */}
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