'use client';

import React, { useState } from 'react';
import Image from 'next/image';

const categories = ['All', 'People', 'Food', 'Water', 'Village', 'Adventure', 'Hosts'];

interface Photo {
  id: number;
  src: string;
  alt: string;
  caption: string;
  category: string;
  aspect: string;
}

const photos: Photo[] = [
  {
    id: 1,
    src: "https://images.unsplash.com/photo-1634141693341-9d51836aa188",
    alt: 'Alleppey backwaters at golden sunrise — calm Kerala waterways with coconut palms and traditional wooden fishing boats',
    caption: 'Sunrise — Alleppey Backwaters',
    category: 'Water',
    aspect: 'aspect-[3/4]'
  },
  {
    id: 2,
    src: "https://img.rocket.new/generatedImages/rocket_gen_img_17c33cf88-1786201505316.png",
    alt: 'Kerala banana leaf meal with fish curry, rice, sambar and chutneys — traditional Sadya served on fresh banana leaf',
    caption: 'Lunch with our local host',
    category: 'Food',
    aspect: 'aspect-[4/3]'
  },
  {
    id: 3,
    src: "https://img.rocket.new/generatedImages/rocket_gen_img_1958cc303-1772360044422.png",
    alt: 'Kerala fishermen casting traditional nets at sunrise over calm Alleppey backwaters — golden morning light',
    caption: '5:48 AM — Kuttanad',
    category: 'Water',
    aspect: 'aspect-[4/3]'
  },
  {
    id: 4,
    src: "https://img.rocket.new/generatedImages/rocket_gen_img_48b36d236-1789943818512.png",
    alt: 'Vast Kuttanad paddy fields stretching to the horizon — lush green rice paddies, the rice bowl of Kerala',
    caption: 'Kuttanad paddy fields',
    category: 'Village',
    aspect: 'aspect-[16/9]'
  },
  {
    id: 5,
    src: "https://images.unsplash.com/photo-1641433348777-c10e0827a7b6",
    alt: 'Kerala beach at golden sunset — dramatic orange sky over Alleppey coast, silhouettes of coconut palms',
    caption: 'Sunset — Alleppey Beach',
    category: 'Water',
    aspect: 'aspect-[3/4]'
  },
  {
    id: 6,
    src: "https://images.unsplash.com/photo-1615035623253-9672a7273770",
    alt: 'Traditional Kerala wooden country boat on calm backwaters — green coconut palms reflecting in still water',
    caption: 'Country boat — backwaters',
    category: 'Water',
    aspect: 'aspect-[4/3]'
  },
  {
    id: 7,
    src: "https://images.unsplash.com/photo-1674739649282-f5b73964ffe4",
    alt: 'Beach football at sunset on Alleppey coast — silhouettes of players against dramatic orange sky',
    caption: 'Beach football — Alleppey coast',
    category: 'Adventure',
    aspect: 'aspect-[4/3]'
  },
  {
    id: 8,
    src: "https://images.unsplash.com/photo-1652079015299-b3ce5e49e21a",
    alt: 'Narrow Kerala village road lined with coconut palms and tropical vegetation — golden afternoon light',
    caption: 'Village road — early morning',
    category: 'Village',
    aspect: 'aspect-[3/4]'
  },
  {
    id: 9,
    src: "https://img.rocket.new/generatedImages/rocket_gen_img_1532fbc5e-1772069362402.png",
    alt: 'Smiling children in a Kerala village — warm natural light, colourful clothes, genuine joy',
    caption: 'Village life — Kuttanad',
    category: 'People',
    aspect: 'aspect-square'
  },
  {
    id: 10,
    src: "https://images.unsplash.com/photo-1630380760875-741991e3021c",
    alt: 'Kerala backwaters at golden hour — coconut palms reflecting in still water, traditional boat in distance',
    caption: 'Golden hour — backwaters',
    category: 'Water',
    aspect: 'aspect-[16/9]'
  },
  {
    id: 11,
    src: "https://img.rocket.new/generatedImages/rocket_gen_img_1f34254b4-1783379375675.png",
    alt: 'Kerala local food — fresh fish curry with coconut milk, served with steamed rice and banana chips',
    caption: 'Local Kerala cuisine',
    category: 'Food',
    aspect: 'aspect-[4/3]'
  },
  {
    id: 12,
    src: "https://images.unsplash.com/photo-1646914069353-413c621e3b9f",
    alt: 'Traditional Kerala fishing nets — Chinese fishing nets at sunset over Alleppey backwaters, silhouetted against orange sky',
    caption: 'Fishing nets — Alleppey',
    category: 'Village',
    aspect: 'aspect-[4/3]'
  }
];

export default function GalleryClient() {
  const [activeCategory, setActiveCategory] = useState('All');
  const [lightboxImg, setLightboxImg] = useState<Photo | null>(null);

  const filtered = activeCategory === 'All' ? photos : photos.filter((p) => p.category === activeCategory);

  return (
    <section className="bg-background py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Filter Tabs */}
        <div className="flex flex-wrap gap-2 mb-10">
          {categories.map((cat) =>
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`text-sm font-medium px-4 py-2 rounded-full border transition-all duration-200 ${
                activeCategory === cat ?
                'text-white border-transparent' : 'border-border text-muted-foreground hover:border-primary/40 hover:text-foreground'}`}
              style={activeCategory === cat ? { background: 'linear-gradient(135deg, #7C3AED, #EC4899)' } : {}}>
              {cat}
            </button>
          )}
        </div>

        {/* Masonry-style Grid */}
        <div className="columns-2 md:columns-3 lg:columns-4 gap-4 space-y-4">
          {filtered.map((photo) =>
            <div
              key={photo.id}
              className="break-inside-avoid group relative overflow-hidden rounded-2xl cursor-pointer mb-4"
              onClick={() => setLightboxImg(photo)}>
              <div className={`relative ${photo.aspect} overflow-hidden`}>
                <Image
                  src={photo.src}
                  alt={photo.alt}
                  fill
                  className="object-cover transition-transform duration-700 group-hover:scale-105"
                  sizes="(max-width: 768px) 50vw, 25vw"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                <div className="absolute bottom-3 left-3 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                  <p className="text-white text-xs font-medium drop-shadow">{photo.caption}</p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Lightbox */}
        {lightboxImg &&
          <div
            className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center p-4"
            onClick={() => setLightboxImg(null)}>
            <button
              className="absolute top-6 right-6 text-white/60 hover:text-white text-3xl leading-none"
              onClick={() => setLightboxImg(null)}>
              ×
            </button>
            <div className="max-w-4xl w-full max-h-[85vh] relative" onClick={(e) => e.stopPropagation()}>
              <div className="relative overflow-hidden rounded-2xl" style={{ aspectRatio: '4/3' }}>
                <Image
                  src={lightboxImg.src}
                  alt={lightboxImg.alt}
                  fill
                  className="object-contain"
                  sizes="90vw"
                  priority
                />
              </div>
              <p className="text-white/60 text-sm text-center mt-4">{lightboxImg.caption}</p>
            </div>
          </div>
        }
      </div>
    </section>
  );
}
