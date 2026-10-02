'use client';

import React, { useState } from 'react';
import Link from 'next/link';

interface Shop {
  id: string;
  name: string;
  slug: string;
  location?: string;
  story?: string;
  heritage?: string;
  owner_name?: string;
  active?: boolean;
}

interface Variant {
  id: string;
  variant_name: string;
  size?: string;
  color?: string;
  price_override?: number | null;
  sku?: string;
  active?: boolean;
}

interface Product {
  id: string;
  name: string;
  slug: string;
  description?: string;
  story_context?: string;
  heritage_note?: string;
  price: number;
  selling_price?: number;
  compare_at_price?: number | null;
  currency: string;
  product_type?: string;
  mockup_url?: string;
  design_front_url?: string;
  gallery_images?: string[];
  featured?: boolean;
  product_status?: string;
  active?: boolean;
}

interface Props {
  shop: Shop;
  product: Product;
  variants: Variant[];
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

export default function ProductDetail({ shop, product, variants, isAdminPreview }: Props) {
  const sizes = [...new Set(variants.filter((v) => v.size).map((v) => v.size!))];
  const colors = [...new Set(variants.filter((v) => v.color).map((v) => v.color!))];

  const [selectedSize, setSelectedSize] = useState<string | null>(sizes[0] ?? null);
  const [selectedColor, setSelectedColor] = useState<string | null>(colors[0] ?? null);
  const [activeImage, setActiveImage] = useState<string | null>(product.mockup_url ?? product.design_front_url ?? null);

  const selectedVariant = variants.find(
    (v) =>
      (!selectedSize || v.size === selectedSize) &&
      (!selectedColor || v.color === selectedColor)
  );

  const basePrice = product.selling_price ?? product.price;
  const displayPrice = selectedVariant?.price_override ?? basePrice;
  const compareAtPrice = product.compare_at_price;
  const showDiscount = compareAtPrice && Number(compareAtPrice) > Number(displayPrice);

  const galleryImages = Array.isArray(product.gallery_images) ? product.gallery_images : [];
  const allImages = [
    ...(product.mockup_url ? [product.mockup_url] : []),
    ...(product.design_front_url ? [product.design_front_url] : []),
    ...galleryImages,
  ];

  const previewSuffix = isAdminPreview ? '?preview=admin' : '';

  return (
    <div className="bg-background min-h-screen">
      {/* Admin Preview Banner */}
      {isAdminPreview && (
        <div className="fixed top-0 left-0 right-0 z-50 bg-amber-500 text-black text-xs font-semibold text-center py-2 px-4">
          🔒 ADMIN PREVIEW — Draft content visible. Not publicly accessible.
          <Link href={`/shop/${shop.slug}/product/${product.slug}${previewSuffix}`} className="ml-3 underline">Exit Preview</Link>
        </div>
      )}

      <div className={`max-w-5xl mx-auto px-5 sm:px-8 pb-32 ${isAdminPreview ? 'pt-16' : 'pt-24 sm:pt-28'}`}>
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-xs text-foreground/40 mb-8 flex-wrap">
          <Link href="/shop" className="hover:text-foreground transition-colors">Collections</Link>
          <span>/</span>
          <Link href={`/shop/${shop.slug}${previewSuffix}`} className="hover:text-foreground transition-colors">{shop.name}</Link>
          <span>/</span>
          <span className="text-foreground/60">{product.name}</span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16">
          {/* ─── LEFT: Images ─────────────────────────────── */}
          <div className="lg:sticky lg:top-8 lg:self-start">
            {/* Main image */}
            <div className="aspect-square rounded-2xl overflow-hidden bg-gradient-to-br from-stone-900 to-stone-800 border border-border mb-3">
              {activeImage ? (
                <img
                  src={activeImage}
                  alt={`${product.name} — ${productTypeLabel[product.product_type ?? 'other']}`}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-8xl opacity-10">
                  {product.product_type === 't_shirt' || product.product_type === 'oversized_t_shirt' ? '👕' :
                   product.product_type === 'tote_bag' ? '👜' :
                   product.product_type === 'mug' ? '☕' :
                   product.product_type === 'cap' ? '🧢' : '🎁'}
                </div>
              )}
            </div>

            {/* Thumbnail strip */}
            {allImages.length > 1 && (
              <div className="flex gap-2 overflow-x-auto pb-1">
                {allImages.map((img, i) => (
                  <button
                    key={i}
                    onClick={() => setActiveImage(img)}
                    className={`flex-shrink-0 w-16 h-16 rounded-xl overflow-hidden border-2 transition-colors ${
                      activeImage === img ? 'border-foreground' : 'border-border hover:border-foreground/30'
                    }`}
                  >
                    <img src={img} alt={`${product.name} view ${i + 1}`} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}

            {/* Shop attribution */}
            <div className="mt-5 flex items-center gap-2 text-xs text-foreground/35">
              <span>From</span>
              <Link href={`/shop/${shop.slug}${previewSuffix}`} className="font-medium text-foreground/50 hover:text-foreground transition-colors">
                {shop.name}
              </Link>
              {shop.location && <><span>·</span><span>{shop.location}</span></>}
            </div>
          </div>

          {/* ─── RIGHT: Product info ───────────────────────── */}
          <div className="flex flex-col">
            {/* Badges */}
            <div className="flex items-center gap-2 mb-4 flex-wrap">
              <span className="text-xs font-medium text-foreground/50 border border-border rounded-full px-3 py-1">
                {productTypeLabel[product.product_type ?? 'other']}
              </span>
              <span className="text-xs font-medium text-amber-400/80 border border-amber-800/40 bg-amber-950/20 rounded-full px-3 py-1">
                Made to Order
              </span>
              {product.featured && (
                <span className="text-xs font-medium text-foreground/60 border border-border rounded-full px-3 py-1">
                  ★ Featured
                </span>
              )}
              {!product.active && isAdminPreview && (
                <span className="text-xs font-medium text-amber-400 border border-amber-800 bg-amber-950/30 rounded-full px-3 py-1">
                  Draft
                </span>
              )}
            </div>

            {/* Product name */}
            <h1 className="font-fraunces text-2xl sm:text-3xl md:text-4xl text-foreground font-medium leading-tight mb-5">
              {product.name}
            </h1>

            {/* Price */}
            <div className="flex items-baseline gap-3 mb-6">
              <span className="text-3xl font-bold text-foreground">
                ₹{Number(displayPrice).toLocaleString('en-IN')}
              </span>
              {showDiscount && (
                <>
                  <span className="text-lg text-foreground/35 line-through">
                    ₹{Number(compareAtPrice).toLocaleString('en-IN')}
                  </span>
                  <span className="text-xs font-semibold text-foreground/60 bg-foreground/10 border border-border rounded-full px-2.5 py-0.5">
                    {Math.round((1 - Number(displayPrice) / Number(compareAtPrice!)) * 100)}% off
                  </span>
                </>
              )}
            </div>

            {/* Description */}
            {product.description && (
              <p className="text-sm sm:text-base text-foreground/60 leading-relaxed mb-5">
                {product.description}
              </p>
            )}

            {/* Color selector */}
            {colors.length > 0 && (
              <div className="mb-5">
                <p className="text-xs font-semibold uppercase tracking-widest text-foreground/40 mb-2.5">
                  Colour{selectedColor ? `: ${selectedColor}` : ''}
                </p>
                <div className="flex flex-wrap gap-2">
                  {colors.map((color) => (
                    <button
                      key={color}
                      onClick={() => setSelectedColor(color)}
                      className={`text-sm px-4 py-2 rounded-xl border transition-colors ${
                        selectedColor === color
                          ? 'bg-foreground text-background border-foreground font-semibold'
                          : 'text-foreground/60 border-border hover:border-foreground/30'
                      }`}
                    >
                      {color}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Size selector */}
            {sizes.length > 0 && (
              <div className="mb-6">
                <p className="text-xs font-semibold uppercase tracking-widest text-foreground/40 mb-2.5">
                  Size{selectedSize ? `: ${selectedSize}` : ''}
                </p>
                <div className="flex flex-wrap gap-2">
                  {sizes.map((size) => {
                    const sizeVariant = variants.find(
                      (v) => v.size === size && (!selectedColor || v.color === selectedColor)
                    );
                    const sizePrice = sizeVariant?.price_override ?? basePrice;
                    const hasPriceOverride = sizeVariant?.price_override != null;
                    return (
                      <button
                        key={size}
                        onClick={() => setSelectedSize(size)}
                        className={`relative text-sm px-4 py-2 rounded-xl border transition-colors ${
                          selectedSize === size
                            ? 'bg-foreground text-background border-foreground font-semibold'
                            : 'text-foreground/60 border-border hover:border-foreground/30'
                        }`}
                      >
                        {size}
                        {hasPriceOverride && (
                          <span className={`block text-xs mt-0.5 ${selectedSize === size ? 'text-background/70' : 'text-foreground/40'}`}>
                            ₹{Number(sizePrice).toLocaleString('en-IN')}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Variant price note */}
            {selectedVariant?.price_override != null && (
              <div className="bg-card border border-border rounded-xl px-4 py-2.5 mb-5">
                <p className="text-xs text-foreground/60">
                  Price for {selectedVariant.variant_name}:{' '}
                  <strong className="text-foreground">₹{Number(selectedVariant.price_override).toLocaleString('en-IN')}</strong>
                </p>
              </div>
            )}

            {/* Add to Cart — placeholder */}
            <div className="space-y-3 mb-8">
              <button
                disabled
                className="w-full bg-foreground/8 text-foreground/30 font-semibold text-sm py-4 rounded-2xl border border-border cursor-not-allowed"
              >
                Add to Cart — Coming in Next Step
              </button>
              <p className="text-xs text-center text-foreground/25">
                Cart &amp; checkout coming soon. This product is made to order.
              </p>
            </div>

            {/* Made to Order info */}
            <div className="bg-card border border-border rounded-2xl p-5 mb-6">
              <div className="flex items-start gap-3">
                <span className="text-xl mt-0.5">🎨</span>
                <div>
                  <p className="text-sm font-semibold text-foreground mb-1">Made to Order</p>
                  <p className="text-xs text-foreground/50 leading-relaxed">
                    Each item is printed after your order is placed. No pre-made stock — your purchase directly supports {shop.name}.
                  </p>
                </div>
              </div>
            </div>

            {/* Story behind the design */}
            {product.story_context && (
              <div className="border-t border-border pt-6 mb-6">
                <span className="text-xs font-semibold uppercase tracking-[0.2em] text-foreground/40 mb-3 block">The Story Behind This Design</span>
                <p className="text-sm text-foreground/60 leading-relaxed italic border-l-2 border-border pl-4">
                  {product.story_context}
                </p>
              </div>
            )}

            {/* Heritage note */}
            {product.heritage_note && (
              <div className="border-t border-border pt-6 mb-6">
                <span className="text-xs font-semibold uppercase tracking-[0.2em] text-foreground/40 mb-3 block">Why This Product Exists</span>
                <p className="text-sm text-foreground/55 leading-relaxed">
                  {product.heritage_note}
                </p>
              </div>
            )}

            {/* The story behind this place */}
            {(shop.story || shop.heritage) && (
              <div className="border-t border-border pt-6 mb-6">
                <span className="text-xs font-semibold uppercase tracking-[0.2em] text-foreground/40 mb-3 block">The Story Behind This Place</span>
                <p className="text-sm text-foreground/55 leading-relaxed line-clamp-4">
                  {shop.story ?? shop.heritage}
                </p>
                <Link
                  href={`/shop/${shop.slug}${previewSuffix}`}
                  className="text-xs text-foreground/40 hover:text-foreground transition-colors mt-2 inline-block"
                >
                  Read the full story →
                </Link>
              </div>
            )}

            {/* Back link */}
            <div className="border-t border-border pt-5">
              <Link
                href={`/shop/${shop.slug}${previewSuffix}`}
                className="text-xs text-foreground/40 hover:text-foreground transition-colors"
              >
                ← Back to {shop.name} collection
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
