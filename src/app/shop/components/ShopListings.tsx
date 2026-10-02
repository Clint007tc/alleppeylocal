'use client';

import React from 'react';
import Link from 'next/link';

interface Shop {
  id: string;
  name: string;
  slug: string;
  tagline?: string;
  story?: string;
  heritage?: string;
  location?: string;
  founded_year?: number;
  owner_name?: string;
  image_url?: string;
  cover_image_url?: string;
  featured?: boolean;
  linked_experience_slug?: string;
}

interface Props {
  shops: Shop[];
}

const categoryColors: Record<string, string> = {
  morning: 'text-amber-400 border-amber-400/30 bg-amber-400/10',
  evening: 'text-violet border-violet/30 bg-violet/10',
};

export default function ShopListings({ shops }: Props) {
  if (!shops?.length) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center">
        <p className="text-foreground/40 text-base">No shops available yet. Check back soon.</p>
      </div>
    );
  }

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
        {shops?.map((shop) => (
          <Link
            key={shop?.id}
            href={`/shop/${shop?.slug}`}
            className="group block bg-card border border-border rounded-3xl overflow-hidden hover:border-lime/30 transition-all duration-300 hover:shadow-[0_8px_32px_rgba(124,58,237,0.15)]"
          >
            {/* Cover image or gradient placeholder */}
            <div className="relative h-48 sm:h-56 overflow-hidden bg-gradient-to-br from-forest-deep to-dark-card">
              {shop?.cover_image_url ? (
                <img
                  src={shop.cover_image_url}
                  alt={`${shop.name} — ${shop.tagline ?? 'local artisan shop'}`}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
              ) : (
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="text-6xl opacity-20">🏺</div>
                </div>
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-card/80 via-transparent to-transparent" />

              {/* Founded year badge */}
              {shop?.founded_year && (
                <div className="absolute top-4 left-4">
                  <span className="text-xs font-semibold text-foreground/60 bg-background/80 backdrop-blur-sm border border-border rounded-full px-2.5 py-1">
                    Est. {shop.founded_year}
                  </span>
                </div>
              )}

              {/* Experience link badge */}
              {shop?.linked_experience_slug && (
                <div className="absolute top-4 right-4">
                  <span className={`text-xs font-semibold border rounded-full px-2.5 py-1 ${categoryColors[shop.linked_experience_slug] ?? 'text-lime border-lime/30 bg-lime/10'}`}>
                    {shop.linked_experience_slug === 'morning' ? 'Morning Experience' : 'Evening Experience'}
                  </span>
                </div>
              )}
            </div>

            {/* Content */}
            <div className="p-5 sm:p-6">
              <div className="flex items-start justify-between gap-3 mb-2">
                <h2 className="font-fraunces text-xl sm:text-2xl text-foreground font-medium leading-tight group-hover:text-lime transition-colors">
                  {shop?.name}
                </h2>
              </div>

              {shop?.location && (
                <p className="text-xs text-foreground/40 uppercase tracking-widest mb-3">{shop.location}</p>
              )}

              {shop?.tagline && (
                <p className="text-sm text-foreground/60 leading-relaxed mb-4 italic">
                  &ldquo;{shop.tagline}&rdquo;
                </p>
              )}

              {shop?.story && (
                <p className="text-sm text-foreground/50 leading-relaxed line-clamp-3 mb-4">
                  {shop.story}
                </p>
              )}

              {shop?.owner_name && (
                <div className="flex items-center gap-2 pt-3 border-t border-border">
                  <div className="w-6 h-6 rounded-full bg-lime/20 flex items-center justify-center text-xs text-lime font-semibold">
                    {shop.owner_name.charAt(0)}
                  </div>
                  <span className="text-xs text-foreground/50">{shop.owner_name}</span>
                  <span className="ml-auto text-xs text-lime font-medium group-hover:translate-x-1 transition-transform">
                    Shop →
                  </span>
                </div>
              )}
            </div>
          </Link>
        ))}
      </div>

      {/* COD notice */}
      <div className="mt-12 bg-card border border-border rounded-2xl p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center gap-4">
        <div className="w-10 h-10 rounded-full bg-lime/10 border border-lime/20 flex items-center justify-center flex-shrink-0 text-lg">
          🏠
        </div>
        <div>
          <p className="text-sm font-semibold text-foreground mb-1">Cash on Delivery — No advance payment required</p>
          <p className="text-sm text-foreground/50">
            All orders are fulfilled directly by the artisan. Pay when your order arrives. Ships across India within 7–10 working days.
          </p>
        </div>
      </div>
    </section>
  );
}
