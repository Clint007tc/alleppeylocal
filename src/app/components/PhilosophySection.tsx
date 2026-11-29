import React from 'react';
import Image from 'next/image';

export default function PhilosophySection() {
  return (
    <section className="bg-card py-16 sm:py-20 md:py-28 px-4 sm:px-6 lg:px-8 relative overflow-hidden border-y border-border">
      <div className="absolute inset-0 hero-grain pointer-events-none" />
      <div className="absolute top-0 left-0 w-96 h-96 blob-green pointer-events-none opacity-50" />
      <div className="absolute bottom-0 right-0 w-80 h-80 blob-pink pointer-events-none opacity-40" />

      <div className="max-w-7xl mx-auto relative z-10">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-20 items-center">
          {/* Text */}
          <div className="animate-on-scroll">
            <span className="inline-block text-xs font-semibold uppercase tracking-widest text-lime border border-lime/30 rounded-full px-3 py-1 mb-6">
              The Hidden Road Philosophy
            </span>
            <h2 className="font-fraunces text-3xl sm:text-4xl md:text-5xl text-foreground font-medium leading-tight mb-8">
              NOT EVERYTHING
              <br />
              WORTH SEEING
              <br />
              <span className="italic genz-text-gradient">IS ON THE MAP.</span>
            </h2>
            <div className="space-y-4 text-muted-foreground text-base leading-relaxed">
              <p>The famous places are easy to find. The interesting ones usually aren&apos;t.</p>
              <p>
                A conversation over breakfast. A fisherman pulling in his nets. A football game on the beach. A road disappearing between the paddy fields. A meal cooked by someone who has lived here all their life.
              </p>
              <p className="text-foreground font-medium">
                These are the moments we come looking for.
              </p>
            </div>

            <div className="mt-8 grid grid-cols-2 gap-4">
              {[
                { label: 'Local access', desc: 'Places most visitors never find' },
                { label: 'Human connection', desc: 'People, not just places' },
                { label: 'Food & culture', desc: 'Authentic, not curated' },
                { label: 'Movement & discovery', desc: 'The road is the experience' }
              ]?.map((item, idx) => {
                const colors = ['#A3E635', '#7C3AED', '#EC4899', '#38BDF8'];
                return (
                  <div key={item?.label} className="border border-border rounded-xl p-4 bg-background/50" style={{ borderColor: `${colors?.[idx]}25` }}>
                    <p className="font-semibold text-sm mb-1" style={{ color: colors?.[idx] }}>{item?.label}</p>
                    <p className="text-muted-foreground text-xs leading-relaxed">{item?.desc}</p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Images — asymmetric bento */}
          <div className="animate-on-scroll grid grid-cols-2 gap-3 sm:gap-4" style={{ transitionDelay: '150ms' }}>
            {/* Tall left: Kerala hidden road */}
            <div className="relative overflow-hidden rounded-2xl col-span-1" style={{ aspectRatio: '3/4' }}>
              <Image
                src="/assets/images/kerala_hidden_road.png"
                alt="A narrow winding Kerala backroad disappearing into lush tropical palms — golden morning light filtering through the canopy, the hidden road that leads somewhere most visitors never find"
                fill
                className="object-cover"
                sizes="(max-width: 1024px) 50vw, 25vw"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-background/50 via-transparent to-transparent" />
            </div>
            <div className="flex flex-col gap-3 sm:gap-4">
              {/* Top right: Kerala fisherman */}
              <div className="relative overflow-hidden rounded-2xl" style={{ aspectRatio: '1/1' }}>
                <Image
                  src="https://img.rocket.new/generatedImages/rocket_gen_img_1958cc303-1772360044422.png"
                  alt="Kerala fisherman casting traditional nets at sunrise over Alleppey backwaters, golden atmospheric light"
                  fill
                  className="object-cover"
                  sizes="(max-width: 1024px) 50vw, 25vw"
                  loading="lazy"
                />
              </div>
              {/* Bottom right: Kerala village road */}
              <div className="relative overflow-hidden rounded-2xl" style={{ aspectRatio: '1/1' }}>
                <Image
                  src="https://images.unsplash.com/photo-1652079015299-b3ce5e49e21a"
                  alt="Narrow Kerala village road lined with coconut palms and tropical vegetation, golden afternoon light filtering through"
                  fill
                  className="object-cover"
                  sizes="(max-width: 1024px) 50vw, 25vw"
                  loading="lazy"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}