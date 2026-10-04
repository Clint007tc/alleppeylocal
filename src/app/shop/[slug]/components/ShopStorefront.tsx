'use client';

import React, { useState, useRef } from 'react';
import Link from 'next/link';

interface Shop {
  id: string;
  name: string;
  slug: string;
  tagline?: string;
  short_description?: string;
  story?: string;
  story_heading?: string;
  heritage?: string;
  location?: string;
  founded_year?: number;
  owner_name?: string;
  owner_story?: string;
  story_attribution?: string;
  image_url?: string;
  cover_image_url?: string;
  photos?: string[];
  linked_experience_slug?: string;
  active?: boolean;
  // Hero / presentation fields (editable via admin)
  hero_eyebrow?: string;
  hero_title?: string;
  hero_description?: string;
}

interface Product {
  id: string;
  name: string;
  slug?: string;
  description?: string;
  story_context?: string;
  price: number;
  selling_price?: number;
  compare_at_price?: number | null;
  currency: string;
  product_type?: string;
  mockup_url?: string;
  image_url?: string;
  featured?: boolean;
  product_status?: string;
  active?: boolean;
}

interface Catalog {
  id: string;
  name: string;
  slug: string;
  description?: string;
  display_heading?: string;
  cover_image_url?: string;
  active?: boolean;
  display_order?: number;
  products: Product[];
}

interface Props {
  shop: Shop;
  catalogs: Catalog[];
  standaloneProducts: Product[];
  isAdminPreview?: boolean;
}

const productTypeLabel: Record<string, string> = {
  t_shirt: 'T-Shirt',
  oversized_t_shirt: 'Oversized T-Shirt',
  hoodie: 'Hoodie',
  tote_bag: 'Tote Bag',
  poster: 'Poster',
  mug: 'Mug',
  cap: 'Cap',
  bottle: 'Bottle',
  keychain: 'Keychain',
  sticker: 'Sticker',
  postcard: 'Postcard',
  merchandise_box: 'Merchandise Box',
  other: 'Merchandise',
};

export default function ShopStorefront({ shop, catalogs, standaloneProducts, isAdminPreview }: Props) {
  const collectionRef = useRef<HTMLDivElement>(null);
  const storyRef = useRef<HTMLDivElement>(null);

  const scrollToCollection = () => {
    collectionRef.current?.scrollIntoView({ behavior: 'smooth' });
  };
  const scrollToStory = () => {
    storyRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const photos = Array.isArray(shop.photos) ? shop.photos : [];
  const heroImage = shop.cover_image_url ?? shop.image_url;
  const allProducts = [...catalogs.flatMap((c) => c.products), ...standaloneProducts];
  const totalProducts = allProducts.length;

  // Resolve hero content: use editable fields with fallback to defaults
  const heroEyebrow = shop.hero_eyebrow || (shop.location ?? null);
  const heroHeading = shop.hero_title || shop.name;
  const heroSubtext = shop.hero_description || shop.tagline || shop.short_description;

  // Local character cards — only show if real data exists
  const characterCards: { icon: string; label: string; text: string }[] = [];
  if (shop.story) characterCards.push({ icon: '📖', label: 'Story', text: shop.story.slice(0, 120) + (shop.story.length > 120 ? '…' : '') });
  if (shop.heritage) characterCards.push({ icon: '🏛️', label: 'Heritage', text: shop.heritage.slice(0, 120) + (shop.heritage.length > 120 ? '…' : '') });
  if (shop.owner_story) characterCards.push({ icon: '👤', label: 'People', text: shop.owner_story.slice(0, 120) + (shop.owner_story.length > 120 ? '…' : '') });
  if (shop.location) characterCards.push({ icon: '📍', label: 'Place', text: shop.location });

  // Determine if there is any collection content to show
  const hasCollectionContent = catalogs.length > 0 || standaloneProducts.length > 0;

  return (
    <div className="bg-background min-h-screen">
      {/* Admin Preview Banner */}
      {isAdminPreview && (
        <div className="fixed top-0 left-0 right-0 z-50 bg-amber-500 text-black text-xs font-semibold text-center py-2 px-4">
          🔒 ADMIN PREVIEW — Draft content visible. Not publicly accessible.
          <Link href={`/shop/${shop.slug}`} className="ml-3 underline">Exit Preview</Link>
        </div>
      )}

      {/* ─── HERO ─────────────────────────────────────────── */}
      <section className={`relative min-h-screen flex flex-col justify-end overflow-hidden ${isAdminPreview ? 'pt-8' : ''}`}>
        {/* Background image */}
        <div className="absolute inset-0">
          {heroImage ? (
            <img
              src={heroImage}
              alt={`${shop.name} — ${shop.location ?? 'Kerala'}`}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-stone-900 via-stone-800 to-stone-900" />
          )}
          {/* Dark gradient overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/50 to-black/20" />
        </div>

        {/* Hero content */}
        <div className="relative z-10 max-w-5xl mx-auto px-5 sm:px-8 pb-16 sm:pb-24 pt-32 w-full">
          {/* Breadcrumb */}
          <div className="flex items-center gap-2 text-xs text-white/40 mb-8">
            <Link href="/shop" className="hover:text-white/70 transition-colors">Collections</Link>
            <span>/</span>
            <span className="text-white/60">{shop.name}</span>
          </div>

          {/* Hero Eyebrow (editable: hero_eyebrow, fallback: location) */}
          {heroEyebrow && (
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-white/50 mb-3">
              {heroEyebrow}
            </p>
          )}

          {/* Hero Heading (editable: hero_title, fallback: shop.name) */}
          <h1 className="font-fraunces text-4xl sm:text-5xl md:text-6xl lg:text-7xl text-white font-medium leading-none mb-4">
            {heroHeading}
          </h1>

          {/* Hero Subtext (editable: hero_description, fallback: tagline/short_description) */}
          {heroSubtext && (
            <p className="text-base sm:text-lg text-white/70 italic mb-8 max-w-xl">
              {heroSubtext}
            </p>
          )}

          {/* CTAs */}
          <div className="flex flex-col sm:flex-row gap-3 sm:gap-4">
            <button
              onClick={scrollToCollection}
              className="inline-flex items-center justify-center gap-2 bg-white text-black font-semibold text-sm px-7 py-3.5 rounded-full hover:bg-white/90 transition-all hover:scale-105 active:scale-100"
            >
              Explore the Collection
              <span>↓</span>
            </button>
            <button
              onClick={scrollToStory}
              className="inline-flex items-center justify-center gap-2 border border-white/30 text-white font-medium text-sm px-7 py-3.5 rounded-full hover:bg-white/10 transition-all"
            >
              Our Story
            </button>
          </div>

          {/* Powered by */}
          <p className="text-xs text-white/25 mt-10">
            Local story &amp; merchandise platform by{' '}
            <Link href="/" className="hover:text-white/50 transition-colors">Hidden Road</Link>
          </p>
        </div>

        {/* Scroll indicator */}
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-10 animate-bounce">
          <div className="w-5 h-8 border border-white/20 rounded-full flex items-start justify-center pt-1.5">
            <div className="w-1 h-2 bg-white/40 rounded-full" />
          </div>
        </div>
      </section>

      {/* ─── STORY ────────────────────────────────────────── */}
      <section ref={storyRef} className="bg-background border-b border-border">
        <div className="max-w-5xl mx-auto px-5 sm:px-8 py-16 sm:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20 items-start">
            <div>
              <span className="text-xs font-semibold uppercase tracking-[0.2em] text-foreground/40 mb-4 block">The Story</span>
              {/* Story heading: editable via story_heading, fallback to shop name */}
              <h2 className="font-fraunces text-3xl sm:text-4xl text-foreground font-medium leading-tight mb-6">
                {shop.story_heading || shop.name}
              </h2>
              {shop.short_description && (
                <p className="text-base sm:text-lg text-foreground/70 italic leading-relaxed mb-5 border-l-2 border-border pl-4">
                  &ldquo;{shop.short_description}&rdquo;
                </p>
              )}
              {shop.story && (
                <p className="text-sm sm:text-base text-foreground/60 leading-relaxed mb-4">
                  {shop.story}
                </p>
              )}
              {shop.heritage && (
                <p className="text-sm text-foreground/55 leading-relaxed mb-4 whitespace-pre-line">
                  {shop.heritage}
                </p>
              )}
              {shop.story_attribution && (
                <p className="text-xs text-foreground/30 italic mt-4">— {shop.story_attribution}</p>
              )}
              {shop.founded_year && (
                <div className="mt-6">
                  <span className="text-xs font-medium text-foreground/40 border border-border rounded-full px-3 py-1.5">
                    Est. {shop.founded_year}
                  </span>
                </div>
              )}
            </div>

            <div className="space-y-5">
              {/* Owner story */}
              {shop.owner_name && shop.owner_story && (
                <div className="bg-card border border-border rounded-2xl p-5 sm:p-6">
                  <div className="flex items-start gap-4">
                    <div className="w-10 h-10 rounded-full bg-foreground/10 border border-border flex items-center justify-center font-fraunces text-foreground font-medium flex-shrink-0">
                      {shop.owner_name.charAt(0)}
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-foreground mb-1">{shop.owner_name}</p>
                      <p className="text-sm text-foreground/55 leading-relaxed">{shop.owner_story}</p>
                    </div>
                  </div>
                </div>
              )}

              {/* Photo gallery */}
              {photos.length > 0 && (
                <div className="grid grid-cols-2 gap-2">
                  {photos.slice(0, 4).map((url, i) => (
                    <div key={i} className={`rounded-xl overflow-hidden bg-card border border-border ${i === 0 && photos.length > 2 ? 'col-span-2 aspect-video' : 'aspect-square'}`}>
                      <img
                        src={url}
                        alt={`${shop.name} — photo ${i + 1}`}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  ))}
                </div>
              )}

              {/* Location link */}
              {shop.linked_experience_slug && (
                <Link
                  href={`/${shop.linked_experience_slug}-experience-detail`}
                  className="flex items-center gap-2 text-xs text-foreground/50 hover:text-foreground transition-colors border border-border rounded-xl px-4 py-3"
                >
                  <span>🚤</span>
                  <span>Seen on {shop.linked_experience_slug === 'morning' ? 'Morning' : 'Evening'} Experience →</span>
                </Link>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ─── WHAT MAKES THIS PLACE SPECIAL ───────────────── */}
      {characterCards.length > 0 && (
        <section className="bg-card border-b border-border">
          <div className="max-w-5xl mx-auto px-5 sm:px-8 py-14 sm:py-20">
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-foreground/40 mb-4 block">What Makes This Place Special</span>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {characterCards.slice(0, 4).map((card, i) => (
                <div key={i} className="bg-background border border-border rounded-2xl p-5">
                  <div className="text-2xl mb-3">{card.icon}</div>
                  <p className="text-xs font-semibold uppercase tracking-widest text-foreground/40 mb-2">{card.label}</p>
                  <p className="text-sm text-foreground/60 leading-relaxed">{card.text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ─── THE COLLECTION ───────────────────────────────── */}
      <section ref={collectionRef} className="bg-background">
        <div className="max-w-5xl mx-auto px-5 sm:px-8 py-16 sm:py-24">
          <div className="mb-10 sm:mb-14">
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-foreground/40 mb-3 block">The Collection</span>
            {/* Collection heading: DB-driven from shop field, fallback to shop name */}
            <h2 className="font-fraunces text-3xl sm:text-4xl text-foreground font-medium leading-tight">
              {shop.story_heading
                ? `${shop.name} Collection`
                : shop.tagline
                  ? shop.tagline
                  : `${shop.name} — Merchandise`}
            </h2>
            <p className="text-sm text-foreground/50 mt-2 max-w-lg">
              Print-on-demand merchandise inspired by {shop.name}. Each piece tells a story.
            </p>
          </div>

          {/* Catalog grid */}
          {!hasCollectionContent ? (
            <div className="text-center py-20 bg-card border border-border rounded-2xl">
              <div className="text-5xl mb-4 opacity-20">🎨</div>
              <p className="text-foreground/40 text-sm font-medium">Collection coming soon.</p>
              <p className="text-foreground/25 text-xs mt-1">Merchandise for this collection is being curated.</p>
            </div>
          ) : (
            <div className="space-y-16">
              {/* Catalogs */}
              {catalogs.map((catalog) => (
                <CatalogSection
                  key={catalog.id}
                  catalog={catalog}
                  shopSlug={shop.slug}
                  isAdminPreview={isAdminPreview}
                />
              ))}

              {/* Standalone products (no catalog) */}
              {standaloneProducts.length > 0 && (
                <div>
                  <div className="mb-6">
                    <h3 className="font-fraunces text-xl sm:text-2xl text-foreground font-medium">Merchandise</h3>
                  </div>
                  <ProductGrid products={standaloneProducts} shopSlug={shop.slug} isAdminPreview={isAdminPreview} />
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      {/* ─── FOOTER BRAND ─────────────────────────────────── */}
      <section className="bg-card border-t border-border">
        <div className="max-w-5xl mx-auto px-5 sm:px-8 py-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <p className="text-sm font-semibold text-foreground">{shop.name}</p>
            {shop.location && <p className="text-xs text-foreground/40 mt-0.5">{shop.location}</p>}
          </div>
          <p className="text-xs text-foreground/30">
            Local story &amp; merchandise platform by{' '}
            <Link href="/" className="hover:text-foreground/60 transition-colors">Hidden Road</Link>
          </p>
        </div>
      </section>

      {/* ─── STICKY MOBILE CTA ────────────────────────────── */}
      <div className="fixed bottom-0 left-0 right-0 z-40 lg:hidden bg-background/95 backdrop-blur-sm border-t border-border px-4 py-3">
        <button
          onClick={scrollToCollection}
          className="w-full bg-foreground text-background font-semibold text-sm py-3.5 rounded-xl hover:bg-foreground/90 transition-colors"
        >
          Shop Collection
        </button>
      </div>
    </div>
  );
}

function CatalogSection({ catalog, shopSlug, isAdminPreview }: { catalog: Catalog; shopSlug: string; isAdminPreview?: boolean }) {
  const [expanded, setExpanded] = useState(true);
  const previewSuffix = isAdminPreview ? '?preview=admin' : '';

  // Catalog heading: use display_heading if set, otherwise catalog name
  const catalogHeading = catalog.display_heading || catalog.name;

  return (
    <div>
      {/* Catalog header */}
      <div className="flex items-start justify-between gap-4 mb-6">
        <div className="flex gap-4 items-start">
          {catalog.cover_image_url && (
            <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-xl overflow-hidden bg-card border border-border flex-shrink-0">
              <img src={catalog.cover_image_url} alt={catalog.name} className="w-full h-full object-cover" />
            </div>
          )}
          <div>
            {!catalog.active && isAdminPreview && (
              <span className="text-xs font-medium text-amber-400 border border-amber-800 bg-amber-950/30 rounded-full px-2 py-0.5 mr-2">Draft</span>
            )}
            {/* Catalog heading: DB-driven from display_heading, fallback to name */}
            <h3 className="font-fraunces text-xl sm:text-2xl text-foreground font-medium leading-tight">
              {catalogHeading}
            </h3>
            {catalog.description && (
              <p className="text-sm text-foreground/50 mt-1 max-w-lg">{catalog.description}</p>
            )}
            <p className="text-xs text-foreground/30 mt-1">
              {catalog.products.length} {catalog.products.length === 1 ? 'piece' : 'pieces'}
            </p>
          </div>
        </div>
        <button
          onClick={() => setExpanded(!expanded)}
          className="text-xs text-foreground/40 hover:text-foreground transition-colors border border-border rounded-lg px-3 py-1.5 flex-shrink-0"
        >
          {expanded ? 'Collapse' : 'Explore'}
        </button>
      </div>

      {/* Products */}
      {expanded && (
        catalog.products.length === 0 ? (
          <div className="text-center py-12 bg-card border border-border rounded-2xl">
            <p className="text-foreground/35 text-sm">New pieces coming soon.</p>
          </div>
        ) : (
          <ProductGrid products={catalog.products} shopSlug={shopSlug} isAdminPreview={isAdminPreview} />
        )
      )}
    </div>
  );
}

function ProductGrid({ products, shopSlug, isAdminPreview }: { products: Product[]; shopSlug: string; isAdminPreview?: boolean }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
      {products.map((product) => (
        <ProductCard key={product.id} product={product} shopSlug={shopSlug} isAdminPreview={isAdminPreview} />
      ))}
    </div>
  );
}

function ProductCard({ product, shopSlug, isAdminPreview }: { product: Product; shopSlug: string; isAdminPreview?: boolean }) {
  const basePrice = product.selling_price ?? product.price;
  const compareAt = product.compare_at_price;
  const showDiscount = compareAt && Number(compareAt) > Number(basePrice);
  const productImage = product.mockup_url ?? product.image_url;
  const previewSuffix = isAdminPreview ? '?preview=admin' : '';
  const href = product.slug ? `/shop/${shopSlug}/product/${product.slug}${previewSuffix}` : '#';

  return (
    <Link
      href={href}
      className="group bg-card border border-border rounded-2xl overflow-hidden flex flex-col hover:border-foreground/20 transition-all hover:shadow-lg hover:shadow-black/20"
    >
      {/* Image */}
      <div className="relative aspect-square bg-gradient-to-br from-stone-900 to-stone-800 overflow-hidden">
        {productImage ? (
          <img
            src={productImage}
            alt={`${product.name} — ${productTypeLabel[product.product_type ?? 'other'] ?? 'Merchandise'}`}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center text-6xl opacity-10">
            {product.product_type === 't_shirt' || product.product_type === 'oversized_t_shirt' ? '👕' :
             product.product_type === 'tote_bag' ? '👜' :
             product.product_type === 'mug' ? '☕' :
             product.product_type === 'cap' ? '🧢' : '🎁'}
          </div>
        )}
        {/* Badges */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5">
          <span className="text-xs font-medium text-foreground/70 bg-background/90 backdrop-blur-sm border border-border rounded-full px-2.5 py-0.5">
            {productTypeLabel[product.product_type ?? 'other'] ?? 'Merchandise'}
          </span>
          {!product.active && isAdminPreview && (
            <span className="text-xs font-medium text-amber-400 bg-amber-950/90 border border-amber-800 rounded-full px-2.5 py-0.5">Draft</span>
          )}
        </div>
        {product.featured && (
          <div className="absolute top-3 right-3">
            <span className="text-xs font-medium text-foreground bg-background/90 backdrop-blur-sm border border-border rounded-full px-2.5 py-0.5">★ Featured</span>
          </div>
        )}
      </div>

      {/* Info */}
      <div className="p-4 sm:p-5 flex flex-col flex-1">
        <h3 className="font-medium text-foreground text-sm sm:text-base leading-snug mb-1.5 group-hover:text-foreground/80 transition-colors">
          {product.name}
        </h3>
        {product.story_context && (
          <p className="text-xs text-foreground/45 italic leading-relaxed mb-2 line-clamp-2">{product.story_context}</p>
        )}
        {product.description && !product.story_context && (
          <p className="text-xs text-foreground/45 leading-relaxed mb-2 line-clamp-2">{product.description}</p>
        )}

        <div className="mt-auto pt-3 border-t border-border flex items-center justify-between gap-2">
          <div className="flex items-baseline gap-2">
            <span className="text-base font-semibold text-foreground">
              ₹{Number(basePrice).toLocaleString('en-IN')}
            </span>
            {showDiscount && (
              <span className="text-xs text-foreground/35 line-through">
                ₹{Number(compareAt).toLocaleString('en-IN')}
              </span>
            )}
          </div>
          <span className="text-xs text-foreground/40 border border-border rounded-full px-2.5 py-0.5">Made to Order</span>
        </div>
      </div>
    </Link>
  );
}
