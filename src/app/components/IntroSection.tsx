import React from 'react';
import Link from 'next/link';
import AppImage from '@/components/ui/AppImage';

export default function IntroSection() {
  return (
    <section className="bg-card py-16 sm:py-20 md:py-28 px-4 sm:px-6 lg:px-8 border-b border-border">
      <div className="max-w-7xl mx-auto">
        <div className="grid lg:grid-cols-2 gap-10 sm:gap-12 lg:gap-20 items-center">
          {/* Image */}
          <div className="animate-on-scroll order-2 lg:order-1">
            <div className="relative overflow-hidden rounded-3xl rounded-tr-7xl aspect-[4/5] shadow-2xl">
              <AppImage
                src="https://images.unsplash.com/photo-1678510132643-2c9bfcbf3ac7"
                alt="Kerala fishermen casting traditional nets at sunrise over calm Alleppey backwaters — golden morning light, coconut palms reflected in still water"
                fill
                className="w-full h-full object-cover"
                sizes="(max-width: 1024px) 100vw, 50vw" />
              {/* Caption overlay */}
              <div className="absolute bottom-5 left-5 bg-background/85 backdrop-blur-sm rounded-xl px-4 py-2 border border-border">
                <p className="text-foreground/70 text-xs">5:48 AM — Kuttanad</p>
              </div>
              {/* Gradient overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-background/40 via-transparent to-transparent" />
            </div>
          </div>

          {/* Text */}
          <div className="order-1 lg:order-2">
            <div className="animate-on-scroll">
              <span className="inline-block text-xs font-semibold uppercase tracking-widest text-lime border border-lime/30 rounded-full px-3 py-1 mb-5 sm:mb-6">
                The Hidden Road Concept
              </span>
              <h2 className="font-fraunces text-section-lg text-foreground mb-5 sm:mb-6 leading-[1.05]">
                NOT EVERYTHING
                <br />
                <span className="italic genz-text-gradient">worth seeing</span>
                <br />
                is on the map.
              </h2>
            </div>
            <div className="animate-on-scroll" style={{ transitionDelay: '120ms' }}>
              <p className="text-base md:text-lg text-muted-foreground leading-relaxed mb-4 sm:mb-5">
                The best way to experience a place isn&apos;t always through its famous attractions.
              </p>
              <p className="text-sm sm:text-base text-muted-foreground leading-relaxed mb-4 sm:mb-5">
                It&apos;s through the roads, people, food, stories and everyday life that most visitors never see. A conversation over breakfast. A fisherman pulling in his nets. A football game on the beach. A road disappearing between the paddy fields.
              </p>
              <p className="text-sm sm:text-base text-foreground leading-relaxed mb-7 sm:mb-8 font-medium">
                These are the moments we come looking for.
              </p>
              <Link
                href="/morning-experience-detail"
                className="inline-flex items-center gap-3 border border-border rounded-full pl-5 sm:pl-6 pr-2 py-2 hover:bg-background hover:shadow-lg hover:border-primary/30 transition-all group">
                <span className="text-sm font-semibold text-foreground">Explore the Experiences</span>
                <span className="w-8 sm:w-9 h-8 sm:h-9 rounded-full text-white flex items-center justify-center group-hover:scale-110 transition-all" style={{ background: 'linear-gradient(135deg, #7C3AED, #EC4899)' }}>
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M7 7h10v10" /><path d="M7 17 17 7" />
                  </svg>
                </span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>);

}