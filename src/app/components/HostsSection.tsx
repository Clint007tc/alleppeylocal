import React from 'react';
import Link from 'next/link';
import Image from 'next/image';

const hosts = [
  {
    name: 'Arun',
    neighborhood: 'Kuttanad',
    hometown: 'Kuttanad, Alleppey',
    languages: 'Malayalam, English, Hindi',
    interests: 'Backwater routes, local food, village history',
    quote: 'I grew up riding these roads. There are places here that most visitors will never find on Google.',
    story: 'Born and raised around Kuttanad, Arun knows the village roads, the best local food spots and exactly where to stop when the light turns golden. He has been guiding small groups through Alleppey\'s backwaters and villages since 2019.',
    image: "https://img.rocket.new/generatedImages/rocket_gen_img_1b346009c-1763295401809.png",
    imageAlt: 'Young Indian man in casual clothes smiling warmly, natural outdoor light, authentic portrait',
    accentColor: '#A3E635',
  },
  {
    name: 'Priya',
    neighborhood: 'Alleppey Town',
    hometown: 'Alleppey Town, Kerala',
    languages: 'Malayalam, English',
    interests: 'Local heritage, storytelling, coastal culture',
    quote: 'Every road here has a story. Most people just need someone to tell it to them.',
    story: 'Priya grew up near the beach and knows every corner of Alleppey\'s history. She studied local heritage before joining Hidden Road Tours and brings a storyteller\'s eye to every experience.',
    image: "https://img.rocket.new/generatedImages/rocket_gen_img_1ba51baaa-1763300497322.png",
    imageAlt: 'Young Indian woman with warm smile, natural light outdoor portrait, authentic and approachable',
    accentColor: '#EC4899',
  },
  {
    name: 'Vineesh',
    neighborhood: 'Punnamada',
    hometown: 'Punnamada, Alleppey',
    languages: 'Malayalam, English, Basic German',
    interests: 'Fishing culture, backwater routes, local food',
    quote: 'The fishermen here start their day at 4 AM. If you want to understand Alleppey, that\'s where you begin.',
    story: 'Vineesh grew up watching the fishermen at Punnamada Lake. He knows the backwater routes, the local fishermen by name and the best spots to see Alleppey away from the tourist path.',
    image: "https://img.rocket.new/generatedImages/rocket_gen_img_1b346009c-1763295401809.png",
    imageAlt: 'Young Indian man with friendly expression, outdoor natural lighting, genuine smile',
    accentColor: '#38BDF8',
  }
];

export default function HostsSection() {
  return (
    <section id="hosts" className="bg-background py-16 sm:py-20 md:py-28 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="max-w-2xl mb-10 sm:mb-14 animate-on-scroll">
          <span className="inline-block text-xs font-semibold uppercase tracking-widest text-lime border border-lime/30 rounded-full px-3 py-1 mb-4">
            Your Local Connection
          </span>
          <h2 className="font-fraunces text-section-lg text-foreground leading-tight mb-3 sm:mb-4">
            Your host is the
            <br />
            <span className="italic genz-text-gradient">gateway to the destination.</span>
          </h2>
          <p className="text-muted-foreground text-sm sm:text-base leading-relaxed max-w-lg">
            Not a tour guide. Not a driver. Someone who grew up here, knows the people, and genuinely wants to share it with you.
          </p>
        </div>

        {/* Host Cards */}
        <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-5 sm:gap-6 md:gap-7">
          {hosts?.map((host, i) =>
            <div
              key={host?.name}
              className="group animate-on-scroll bg-card border border-border rounded-3xl overflow-hidden card-hover"
              style={{ transitionDelay: `${i * 120}ms` }}>
              {/* Photo */}
              <div className="relative overflow-hidden" style={{ aspectRatio: '3/4' }}>
                <Image
                  src={host?.image}
                  alt={host?.imageAlt}
                  fill
                  className="object-cover transition-transform duration-700 group-hover:scale-105"
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-background/90 via-transparent to-transparent" />
                <div className="absolute bottom-4 left-4 right-4">
                  <p className="text-foreground font-fraunces text-xl font-medium">{host?.name}</p>
                  <p className="text-foreground/55 text-xs mt-0.5">{host?.hometown}</p>
                </div>
              </div>

              {/* Info */}
              <div className="p-5 sm:p-6">
                {/* Quote */}
                <blockquote className="text-foreground/70 text-sm italic leading-relaxed mb-4 border-l-2 pl-3" style={{ borderColor: host?.accentColor }}>
                  &ldquo;{host?.quote}&rdquo;
                </blockquote>

                <p className="text-muted-foreground text-sm leading-relaxed mb-4">{host?.story}</p>

                <div className="space-y-2.5 border-t border-border pt-4">
                  <div>
                    <p className="text-xs uppercase tracking-widest text-muted-foreground mb-0.5 font-semibold">Languages</p>
                    <p className="text-sm text-foreground">{host?.languages}</p>
                  </div>
                  <div>
                    <p className="text-xs uppercase tracking-widest text-muted-foreground mb-0.5 font-semibold">Interests</p>
                    <p className="text-sm text-foreground">{host?.interests}</p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="mt-8 sm:mt-10 text-center animate-on-scroll">
          <Link
            href="/about"
            className="inline-flex items-center gap-3 border border-border rounded-full pl-5 sm:pl-6 pr-2 py-2 hover:bg-card hover:shadow-md hover:border-primary/30 transition-all group">
            <span className="text-sm font-semibold text-foreground">Meet the Full Team</span>
            <span className="w-8 sm:w-9 h-8 sm:h-9 rounded-full text-white flex items-center justify-center group-hover:scale-110 transition-all" style={{ background: 'linear-gradient(135deg, #7C3AED, #EC4899)' }}>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M7 7h10v10" /><path d="M7 17 17 7" />
              </svg>
            </span>
          </Link>
        </div>
      </div>
    </section>
  );
}
