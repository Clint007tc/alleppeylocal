import React from 'react';
import AppImage from '@/components/ui/AppImage';

// BENTO GRID AUDIT:
// Array has 8 cards: [Sunrise, Toddy Tapping, Fishing, Kuttanad, Village Roads, Beach Football, History, Kerala Food]
// 
// Desktop grid-cols-4:
// Row 1: [col-1: Sunrise cs-1] [col-2: Toddy Tapping cs-1] [col-3+4: Fishing cs-2]
// Row 2: [col-1+2: Kuttanad cs-2] [col-3: Village Roads cs-1] [col-4: Beach Football cs-1]
// Row 3: [col-1: History cs-1] [col-2+3+4: Kerala Food cs-3]
// Placed 8/8 cards ✓

const gridItems = [
{
  id: 'sunrise',
  title: 'Sunrise',
  desc: 'Start before the crowds.',
  emoji: '🌅',
  image: "https://images.unsplash.com/photo-1627058672015-68128df327f1",
  imageAlt: 'Kerala sunrise over misty water, dark atmospheric golden horizon',
  colSpan: 'md:col-span-1',
  tall: false
},
{
  id: 'toddy',
  title: 'Toddy Tapping',
  desc: 'A traditional local practice.',
  emoji: '🥥',
  image: "https://images.unsplash.com/photo-1674113094656-afb67e01586c",
  imageAlt: 'Coconut palm trees in Kerala, lush green, atmospheric dim light',
  colSpan: 'md:col-span-1',
  tall: false
},
{
  id: 'fishing',
  title: 'Fishing',
  desc: 'Watch local fishing techniques.',
  emoji: '🎣',
  image: "https://img.rocket.new/generatedImages/rocket_gen_img_1958cc303-1772360044422.png",
  imageAlt: 'Fishermen casting nets over Kerala backwaters at dawn, dark moody atmospheric water',
  colSpan: 'md:col-span-2',
  tall: false
},
{
  id: 'kuttanad',
  title: 'Kuttanad',
  desc: 'Explore the paddy fields.',
  emoji: '🌾',
  image: "/assets/images/0EB62883-A7CB-4B2F-91D7-6220E03713A6-1789946237542.png",
  imageAlt: 'Kuttanad paddy fields — lush green rice paddies of Kerala stretching to the horizon with coconut palms',
  colSpan: 'md:col-span-2',
  tall: false
},
{
  id: 'village',
  title: 'Village Roads',
  desc: 'Roads tourists rarely see.',
  emoji: '🛵',
  image: "https://img.rocket.new/generatedImages/rocket_gen_img_1e2886e7f-1766578846464.png",
  imageAlt: 'Narrow Kerala village road lined with coconut palms, dim atmospheric golden light, shadows',
  colSpan: 'md:col-span-1',
  tall: false
},
{
  id: 'football',
  title: 'Beach Football',
  desc: 'Local sporting culture.',
  emoji: '⚽',
  image: "https://images.unsplash.com/photo-1727084042418-04f107804e4d",
  imageAlt: 'Beach football at sunset, silhouettes of players against orange sky, dark atmospheric',
  colSpan: 'md:col-span-1',
  tall: false
},
{
  id: 'history',
  title: 'History',
  desc: "Discover Alleppey\'s past.",
  emoji: '🏛️',
  image: "https://img.rocket.new/generatedImages/rocket_gen_img_1cac9003d-1783797182109.png",
  imageAlt: 'Historic Kerala architecture, old lighthouse or colonial building, dim moody atmospheric light',
  colSpan: 'md:col-span-1',
  tall: false
},
{
  id: 'food',
  title: 'Kerala Food',
  desc: 'Eat with locals.',
  emoji: '🍛',
  image: "https://img.rocket.new/generatedImages/rocket_gen_img_172e64007-1785069463130.png",
  imageAlt: 'Kerala banana leaf meal with fish curry and rice, bright well-lit food photography',
  colSpan: 'md:col-span-3',
  tall: false
}];


export default function ExperiencesGridSection() {
  return (
    <section className="bg-cream-dark py-20 md:py-28 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 animate-on-scroll">
          <div>
            <span className="inline-block text-xs font-semibold uppercase tracking-widest text-muted border border-border rounded-full px-3 py-1 mb-4">
              What You&apos;ll Experience
            </span>
            <h2 className="font-fraunces text-section-lg text-foreground leading-tight">
              Real Alleppey.
              <br />
              <span className="italic text-primary">All of it.</span>
            </h2>
          </div>
        </div>

        {/* Bento Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4 auto-rows-[180px] md:auto-rows-[200px]">
          {/* Row 1: Sunrise cs-1 | Toddy cs-1 | Fishing cs-2 */}
          {/* [col-1: Sunrise cs-1] */}
          <div className="col-span-1 animate-on-scroll group relative overflow-hidden rounded-2xl cursor-pointer">
            <AppImage
              src={gridItems?.[0]?.image}
              alt={gridItems?.[0]?.imageAlt}
              fill
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
              sizes="(max-width: 768px) 50vw, 25vw" />
            
            <div className="absolute inset-0 bg-gradient-to-t from-foreground/70 via-transparent to-transparent" />
            <div className="absolute bottom-3 left-3">
              <p className="text-primary-foreground text-sm font-semibold">{gridItems?.[0]?.emoji} {gridItems?.[0]?.title}</p>
              <p className="text-primary-foreground/60 text-xs">{gridItems?.[0]?.desc}</p>
            </div>
          </div>

          {/* [col-2: Toddy Tapping cs-1] */}
          <div className="col-span-1 animate-on-scroll group relative overflow-hidden rounded-2xl cursor-pointer" style={{ transitionDelay: '60ms' }}>
            <AppImage
              src={gridItems?.[1]?.image}
              alt={gridItems?.[1]?.imageAlt}
              fill
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
              sizes="(max-width: 768px) 50vw, 25vw" />
            
            <div className="absolute inset-0 bg-gradient-to-t from-foreground/70 via-transparent to-transparent" />
            <div className="absolute bottom-3 left-3">
              <p className="text-primary-foreground text-sm font-semibold">{gridItems?.[1]?.emoji} {gridItems?.[1]?.title}</p>
              <p className="text-primary-foreground/60 text-xs">{gridItems?.[1]?.desc}</p>
            </div>
          </div>

          {/* [col-3+4: Fishing cs-2] */}
          <div className="col-span-2 animate-on-scroll group relative overflow-hidden rounded-2xl cursor-pointer" style={{ transitionDelay: '120ms' }}>
            <AppImage
              src={gridItems?.[2]?.image}
              alt={gridItems?.[2]?.imageAlt}
              fill
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
              sizes="(max-width: 768px) 100vw, 50vw" />
            
            <div className="absolute inset-0 bg-gradient-to-t from-foreground/70 via-transparent to-transparent" />
            <div className="absolute bottom-3 left-3">
              <p className="text-primary-foreground text-base font-semibold">{gridItems?.[2]?.emoji} {gridItems?.[2]?.title}</p>
              <p className="text-primary-foreground/60 text-xs">{gridItems?.[2]?.desc}</p>
            </div>
          </div>

          {/* Row 2: Kuttanad cs-2 | Village Roads cs-1 | Beach Football cs-1 */}
          {/* [col-1+2: Kuttanad cs-2] */}
          <div className="col-span-2 animate-on-scroll group relative overflow-hidden rounded-2xl cursor-pointer" style={{ transitionDelay: '180ms' }}>
            <AppImage
              src={gridItems?.[3]?.image}
              alt={gridItems?.[3]?.imageAlt}
              fill
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
              sizes="(max-width: 768px) 100vw, 50vw" />
            
            <div className="absolute inset-0 bg-gradient-to-t from-foreground/70 via-transparent to-transparent" />
            <div className="absolute bottom-3 left-3">
              <p className="text-primary-foreground text-base font-semibold">{gridItems?.[3]?.emoji} {gridItems?.[3]?.title}</p>
              <p className="text-primary-foreground/60 text-xs">{gridItems?.[3]?.desc}</p>
            </div>
          </div>

          {/* [col-3: Village Roads cs-1] */}
          <div className="col-span-1 animate-on-scroll group relative overflow-hidden rounded-2xl cursor-pointer" style={{ transitionDelay: '240ms' }}>
            <AppImage
              src={gridItems?.[4]?.image}
              alt={gridItems?.[4]?.imageAlt}
              fill
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
              sizes="(max-width: 768px) 50vw, 25vw" />
            
            <div className="absolute inset-0 bg-gradient-to-t from-foreground/70 via-transparent to-transparent" />
            <div className="absolute bottom-3 left-3">
              <p className="text-primary-foreground text-sm font-semibold">{gridItems?.[4]?.emoji} {gridItems?.[4]?.title}</p>
              <p className="text-primary-foreground/60 text-xs">{gridItems?.[4]?.desc}</p>
            </div>
          </div>

          {/* [col-4: Beach Football cs-1] */}
          <div className="col-span-1 animate-on-scroll group relative overflow-hidden rounded-2xl cursor-pointer" style={{ transitionDelay: '300ms' }}>
            <AppImage
              src={gridItems?.[5]?.image}
              alt={gridItems?.[5]?.imageAlt}
              fill
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
              sizes="(max-width: 768px) 50vw, 25vw" />
            
            <div className="absolute inset-0 bg-gradient-to-t from-foreground/70 via-transparent to-transparent" />
            <div className="absolute bottom-3 left-3">
              <p className="text-primary-foreground text-sm font-semibold">{gridItems?.[5]?.emoji} {gridItems?.[5]?.title}</p>
              <p className="text-primary-foreground/60 text-xs">{gridItems?.[5]?.desc}</p>
            </div>
          </div>

          {/* Row 3: History cs-1 | Kerala Food cs-3 */}
          {/* [col-1: History cs-1] */}
          <div className="col-span-1 animate-on-scroll group relative overflow-hidden rounded-2xl cursor-pointer" style={{ transitionDelay: '360ms' }}>
            <AppImage
              src={gridItems?.[6]?.image}
              alt={gridItems?.[6]?.imageAlt}
              fill
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
              sizes="(max-width: 768px) 50vw, 25vw" />
            
            <div className="absolute inset-0 bg-gradient-to-t from-foreground/70 via-transparent to-transparent" />
            <div className="absolute bottom-3 left-3">
              <p className="text-primary-foreground text-sm font-semibold">{gridItems?.[6]?.emoji} {gridItems?.[6]?.title}</p>
              <p className="text-primary-foreground/60 text-xs">{gridItems?.[6]?.desc}</p>
            </div>
          </div>

          {/* [col-2+3+4: Kerala Food cs-3] */}
          <div className="col-span-1 md:col-span-3 animate-on-scroll group relative overflow-hidden rounded-2xl cursor-pointer" style={{ transitionDelay: '420ms' }}>
            <AppImage
              src={gridItems?.[7]?.image}
              alt={gridItems?.[7]?.imageAlt}
              fill
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
              sizes="(max-width: 768px) 100vw, 75vw" />
            
            <div className="absolute inset-0 bg-gradient-to-t from-foreground/50 via-transparent to-transparent" />
            <div className="absolute bottom-3 left-3">
              <p className="text-primary-foreground text-base font-semibold">{gridItems?.[7]?.emoji} {gridItems?.[7]?.title}</p>
              <p className="text-primary-foreground/60 text-xs">{gridItems?.[7]?.desc}</p>
            </div>
          </div>
        </div>
      </div>
    </section>);

}