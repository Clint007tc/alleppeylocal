import React from 'react';
import Image from 'next/image';

export default function AboutStory() {
  return (
    <>
      {/* Story Section */}
      <section className="bg-background py-20 md:py-28 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">

          {/* The Problem */}
          <div className="grid lg:grid-cols-2 gap-16 items-center mb-20">
            <div className="animate-on-scroll">
              <span className="inline-block text-xs font-semibold uppercase tracking-widest text-lime border border-lime/30 rounded-full px-3 py-1 mb-6">
                The Problem
              </span>
              <h2 className="font-fraunces text-3xl md:text-4xl text-foreground font-medium leading-tight mb-6">
                Most visitors see Alleppey through the same few experiences.
              </h2>
              <p className="text-muted-foreground text-base leading-relaxed mb-4">
                Houseboat. Backwater cruise. Coir factory. Repeat.
              </p>
              <p className="text-muted-foreground text-base leading-relaxed">
                There is nothing wrong with those experiences. But they represent a fraction of what Alleppey actually is. The fishermen, the farmers, the toddy tappers, the beach football, the village kitchens — these are the parts that most visitors never see.
              </p>
            </div>
            <div className="animate-on-scroll" style={{ transitionDelay: '150ms' }}>
              <div className="relative overflow-hidden rounded-3xl shadow-xl" style={{ aspectRatio: '4/3' }}>
                <Image
                  src="https://img.rocket.new/generatedImages/rocket_gen_img_49033bdfb-1789943818735.png"
                  alt="Vast Kuttanad paddy fields stretching to the horizon — lush green rice paddies of Kerala, the rice bowl of India, flat landscape with coconut palms"
                  fill
                  className="object-cover"
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-background/60 via-transparent to-transparent" />
              </div>
            </div>
          </div>

          {/* Solution */}
          <div className="relative rounded-3xl p-8 md:p-12 overflow-hidden animate-on-scroll" style={{ background: 'linear-gradient(135deg, #7C3AED 0%, #6D28D9 50%, #EC4899 100%)' }}>
            <div className="absolute inset-0 hero-grain pointer-events-none" />
            <div className="absolute top-0 right-0 w-64 h-64 blob-sand pointer-events-none" />
            <div className="relative z-10 max-w-3xl">
              <span className="inline-block text-xs font-semibold uppercase tracking-widest text-lime border border-lime/40 rounded-full px-3 py-1 mb-6">
                Our Answer
              </span>
              <h2 className="font-fraunces text-3xl md:text-4xl text-white font-medium leading-tight mb-6">
                So we built a small-group experience company designed around local people, food, stories and everyday life.
              </h2>
              <p className="text-white/75 text-base leading-relaxed mb-4">
                Two experiences. Morning and evening. Maximum ten guests each. Never more than twenty people per day.
              </p>
              <p className="text-white/75 text-base leading-relaxed font-medium">
                We&apos;d rather host ten people exceptionally well than rush a hundred people through the same itinerary.
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}