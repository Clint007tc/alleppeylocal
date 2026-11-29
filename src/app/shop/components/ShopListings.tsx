'use client';

import React from 'react';
import Link from 'next/link';

interface Shop {
  id: string;
  name: string;
  slug: string;
  short_description?: string;
  tagline?: string;
  story?: string;
  location?: string;
  founded_year?: number;
  cover_image_url?: string;
  image_url?: string;
  featured?: boolean;
  linked_experience_slug?: string;
}

interface Props {
  shops: Shop[];
}

export default function ShopListings({ shops }: Props) {
  if (!shops?.length) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 text-center">
        <div className="text-5xl mb-4 opacity-30">🏺</div>
        <p className="text-foreground/40 text-base font-medium">No collections yet.</p>
        <p className="text-foreground/30 text-sm mt-1">Heritage stories and merchandise are being curated. Check back soon.</p>
      </div>
    );
  }

  const featured = shops.filter((s) => s.featured);
  const rest = shops.filter((s) => !s.featured);

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
      {featured.length > 0 && (
        <div className="mb-12">
          <span className="text-xs font-semibold uppercase tracking-widest text-lime mb-4 block">Featured Collections</span>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {featured.map((shop) => (
              <ShopCard key={shop.id} shop={shop} large />
            ))}
          </div>
        </div>
      )}

      {rest.length > 0 && (
        <div>
          {featured.length > 0 && (
            <span className="text-xs font-semibold uppercase tracking-widest text-foreground/40 mb-4 block">All Collections</span>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 lg:gap-6">
            {rest.map((shop) => (
              <ShopCard key={shop.id} shop={shop} />
            ))}
          </div>
        </div>
      )}

      <div className="mt-14 bg-card border border-border rounded-2xl p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center gap-4">
        <div className="w-10 h-10 rounded-full bg-lime/10 border border-lime/20 flex items-center justify-center flex-shrink-0 text-lg">
          📦
        </div>
        <div>
          <p className="text-sm font-semibold text-foreground mb-1">Print-on-Demand · Cash on Delivery</p>
          <p className="text-sm text-foreground/50">
            Every product is printed after your order. No advance payment — pay in cash when it arrives. Ships across India.
          </p>
        </div>
      </div>
    </section>
  );
}

function ShopCard({ shop, large }: { shop: Shop; large?: boolean }) {
  return (
    <Link
      href={`/shop/${shop.slug}`}
      className={`group block bg-card border border-border rounded-3xl overflow-hidden hover:border-lime/30 transition-all duration-300 hover:shadow-[0_8px_32px_rgba(124,58,237,0.12)] ${large ? '' : ''}`}
    >
      <div className={`relative overflow-hidden bg-gradient-to-br from-forest-deep to-dark-card ${large ? 'h-56 sm:h-64' : 'h-44 sm:h-52'}`}>
        {shop.cover_image_url ? (
          <img
            src={shop.cover_image_url}
            alt={`${shop.name} — heritage collection`}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-6xl opacity-15">🏺</div>
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-card/90 via-card/20 to-transparent" />

        {shop.featured && (
          <div className="absolute top-4 left-4">
            <span className="text-xs font-semibold text-lime bg-background/90 backdrop-blur-sm border border-lime/30 rounded-full px-2.5 py-1">
              Featured
            </span>
          </div>
        )}
        {shop.founded_year && (
          <div className="absolute top-4 right-4">
            <span className="text-xs font-medium text-foreground/60 bg-background/80 backdrop-blur-sm border border-border rounded-full px-2.5 py-1">
              Est. {shop.founded_year}
            </span>
          </div>
        )}
      </div>

      <div className="p-5 sm:p-6">
        {shop.location && (
          <p className="text-xs text-foreground/40 uppercase tracking-widest mb-2">{shop.location}</p>
        )}
        <h2 className={`font-fraunces text-foreground font-medium leading-tight group-hover:text-lime transition-colors mb-2 ${large ? 'text-2xl sm:text-3xl' : 'text-xl sm:text-2xl'}`}>
          {shop.name}
        </h2>
        {(shop.short_description || shop.tagline) && (
          <p className="text-sm text-foreground/55 leading-relaxed line-clamp-2 mb-3 italic">
            &ldquo;{shop.short_description ?? shop.tagline}&rdquo;
          </p>
        )}
        {shop.story && (
          <p className="text-sm text-foreground/45 leading-relaxed line-clamp-2 mb-4">
            {shop.story}
          </p>
        )}
        <div className="flex items-center justify-between pt-3 border-t border-border">
          <span className="text-xs text-foreground/40 uppercase tracking-widest">Heritage Collection</span>
          <span className="text-xs text-lime font-medium group-hover:translate-x-1 transition-transform">
            Discover →
          </span>
        </div>
      </div>
    </Link>
  );
}
