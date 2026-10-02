'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useCart } from '@/contexts/CartContext';

interface Shop {
  id: string;
  name: string;
  slug: string;
  short_description?: string;
  tagline?: string;
  story?: string;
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
}

interface Variant {
  id: string;
  variantName: string;
  size?: string;
  color?: string;
  priceOverride?: number;
  sku?: string;
}

interface Product {
  id: string;
  shop_id: string;
  name: string;
  description?: string;
  story_context?: string;
  heritage_note?: string;
  price: number;
  selling_price?: number;
  currency: string;
  product_type?: string;
  mockup_url?: string;
  design_front_url?: string;
  gallery_images?: string[];
  featured?: boolean;
  product_status?: string;
  variants?: Variant[];
}

interface Props {
  shop: Shop;
  products: Product[];
}

const productTypeLabel: Record<string, string> = {
  t_shirt: 'T-Shirt',
  tote_bag: 'Tote Bag',
  poster: 'Poster',
  mug: 'Mug',
  cap: 'Cap',
  other: 'Merchandise',
};

export default function ShopDetail({ shop, products }: Props) {
  const { addItem, items, totalItems, totalAmount } = useCart();
  const [showCart, setShowCart] = useState(false);
  const [addedMap, setAddedMap] = useState<Record<string, boolean>>({});

  const handleAddToCart = (product: Product, variant?: Variant) => {
    const price = variant?.priceOverride ?? product.selling_price ?? product.price;
    addItem({
      productId: product.id,
      productName: product.name,
      shopId: shop.id,
      shopName: shop.name,
      shopSlug: shop.slug,
      price,
      mockupUrl: product.mockup_url,
      variant: variant
        ? {
            id: variant.id,
            variantName: variant.variantName,
            size: variant.size,
            color: variant.color,
            priceOverride: variant.priceOverride,
          }
        : undefined,
    });
    const key = variant ? `${product.id}__${variant.id}` : product.id;
    setAddedMap((prev) => ({ ...prev, [key]: true }));
    setTimeout(() => setAddedMap((prev) => ({ ...prev, [key]: false })), 1800);
  };

  const photos = shop.photos ?? [];

  return (
    <>
      {/* Floating Cart Button */}
      {totalItems > 0 && (
        <div className="fixed bottom-6 right-4 sm:right-6 z-50">
          <button
            onClick={() => setShowCart(true)}
            className="flex items-center gap-2.5 bg-lime text-background font-semibold text-sm px-5 py-3 rounded-full shadow-lg hover:bg-lime/90 transition-all hover:scale-105"
          >
            <span>🛒</span>
            <span>{totalItems} item{totalItems !== 1 ? 's' : ''}</span>
            <span className="opacity-70">·</span>
            <span>₹{totalAmount.toLocaleString('en-IN')}</span>
          </button>
        </div>
      )}

      {/* Cart Drawer */}
      {showCart && (
        <CartDrawer
          items={items}
          shopSlug={shop.slug}
          onClose={() => setShowCart(false)}
        />
      )}

      {/* Hero */}
      <div className="bg-background pt-24 sm:pt-28 pb-0 relative overflow-hidden border-b border-border">
        <div className="absolute inset-0 hero-grain pointer-events-none" />
        <div className="absolute top-0 left-0 w-96 h-96 blob-green pointer-events-none opacity-40" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-10 relative z-10">
          <div className="flex items-center gap-2 text-xs text-foreground/40 mb-6">
            <Link href="/shop" className="hover:text-foreground transition-colors">Collections</Link>
            <span>/</span>
            <span className="text-foreground/60">{shop.name}</span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-16 items-start">
            <div>
              {shop.location && (
                <p className="text-xs text-foreground/40 uppercase tracking-widest mb-3">{shop.location}</p>
              )}
              <h1 className="font-fraunces text-3xl sm:text-4xl md:text-5xl text-foreground font-medium leading-tight mb-3">
                {shop.name}
              </h1>
              {(shop.short_description || shop.tagline) && (
                <p className="text-base sm:text-lg text-foreground/60 italic mb-5">
                  &ldquo;{shop.short_description ?? shop.tagline}&rdquo;
                </p>
              )}
              {shop.story && (
                <p className="text-sm sm:text-base text-foreground/60 leading-relaxed mb-5">
                  {shop.story}
                </p>
              )}
              <div className="flex flex-wrap gap-3">
                {shop.founded_year && (
                  <span className="text-xs font-medium text-foreground/50 border border-border rounded-full px-3 py-1.5">
                    Est. {shop.founded_year}
                  </span>
                )}
                {shop.linked_experience_slug && (
                  <Link
                    href={`/${shop.linked_experience_slug}-experience-detail`}
                    className="text-xs font-medium text-lime border border-lime/30 rounded-full px-3 py-1.5 hover:bg-lime/10 transition-colors"
                  >
                    Seen on {shop.linked_experience_slug === 'morning' ? 'Morning' : 'Evening'} Experience →
                  </Link>
                )}
              </div>
            </div>

            <div className="relative h-56 sm:h-72 lg:h-80 rounded-2xl overflow-hidden bg-gradient-to-br from-forest-deep to-dark-card">
              {shop.cover_image_url ? (
                <img
                  src={shop.cover_image_url}
                  alt={`${shop.name} — heritage story`}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="absolute inset-0 flex items-center justify-center text-7xl opacity-15">🏺</div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Heritage / Full Story */}
      {shop.heritage && (
        <div className="bg-card border-b border-border">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
            <div className="max-w-3xl">
              <span className="text-xs font-semibold uppercase tracking-widest text-lime mb-4 block">The Story</span>
              <p className="text-sm sm:text-base text-foreground/65 leading-relaxed whitespace-pre-line">{shop.heritage}</p>
              {shop.story_attribution && (
                <p className="text-xs text-foreground/35 mt-4 italic">— {shop.story_attribution}</p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Photo Gallery */}
      {photos.length > 0 && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <span className="text-xs font-semibold uppercase tracking-widest text-foreground/40 mb-4 block">Gallery</span>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
            {photos.map((url, i) => (
              <div key={i} className="aspect-square rounded-xl overflow-hidden bg-card border border-border">
                <img src={url} alt={`${shop.name} photo ${i + 1}`} className="w-full h-full object-cover" />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Owner Story */}
      {shop.owner_name && shop.owner_story && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="bg-card border border-border rounded-2xl p-6 sm:p-8 flex gap-5 items-start">
            <div className="w-12 h-12 rounded-full bg-lime/20 border border-lime/30 flex items-center justify-center text-lg font-fraunces text-lime flex-shrink-0">
              {shop.owner_name.charAt(0)}
            </div>
            <div>
              <p className="text-sm font-semibold text-foreground mb-1">{shop.owner_name}</p>
              <p className="text-sm text-foreground/55 leading-relaxed">{shop.owner_story}</p>
            </div>
          </div>
        </div>
      )}

      {/* Products — "Take the Story Home" */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-24">
        <div className="mb-8 mt-4">
          <span className="text-xs font-semibold uppercase tracking-widest text-lime mb-2 block">Merchandise</span>
          <h2 className="font-fraunces text-2xl sm:text-3xl text-foreground font-medium">
            Take the Story Home
          </h2>
          <p className="text-sm text-foreground/50 mt-1">Print-on-demand merchandise inspired by {shop.name}.</p>
        </div>

        {products.length === 0 ? (
          <div className="text-center py-16 bg-card border border-border rounded-2xl">
            <div className="text-4xl mb-3 opacity-20">🎨</div>
            <p className="text-foreground/40 text-sm">No products yet.</p>
            <p className="text-foreground/30 text-xs mt-1">Merchandise for this collection is being designed.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 lg:gap-6">
            {products.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onAddToCart={handleAddToCart}
                addedMap={addedMap}
              />
            ))}
          </div>
        )}
      </div>
    </>
  );
}

function ProductCard({
  product,
  onAddToCart,
  addedMap,
}: {
  product: Product;
  onAddToCart: (product: Product, variant?: Variant) => void;
  addedMap: Record<string, boolean>;
}) {
  const [selectedVariant, setSelectedVariant] = useState<Variant | undefined>(
    product.variants?.[0]
  );

  const displayPrice = selectedVariant?.priceOverride ?? product.selling_price ?? product.price;
  const hasVariants = (product.variants?.length ?? 0) > 0;
  const cartKey = selectedVariant ? `${product.id}__${selectedVariant.id}` : product.id;
  const justAdded = addedMap[cartKey];

  const sizes = product.variants
    ? [...new Set(product.variants.filter((v) => v.size).map((v) => v.size!))]
    : [];
  const colors = product.variants
    ? [...new Set(product.variants.filter((v) => v.color).map((v) => v.color!))]
    : [];

  const selectVariant = (size?: string, color?: string) => {
    if (!product.variants) return;
    const match = product.variants.find(
      (v) =>
        (!size || v.size === size) &&
        (!color || v.color === color)
    );
    if (match) setSelectedVariant(match);
  };

  return (
    <div className="bg-card border border-border rounded-2xl overflow-hidden flex flex-col group hover:border-lime/20 transition-colors">
      {/* Mockup image */}
      <div className="h-52 bg-gradient-to-br from-forest-deep/50 to-dark-card relative overflow-hidden">
        {product.mockup_url ? (
          <img
            src={product.mockup_url}
            alt={`${product.name} mockup`}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center text-5xl opacity-15">
            {product.product_type === 't_shirt' ? '👕' : product.product_type === 'tote_bag' ? '👜' : product.product_type === 'poster' ? '🖼️' : '🎁'}
          </div>
        )}
        <div className="absolute top-3 left-3">
          <span className="text-xs font-medium text-foreground/60 bg-background/85 backdrop-blur-sm border border-border rounded-full px-2 py-0.5">
            {productTypeLabel[product.product_type ?? 'other'] ?? 'Merchandise'}
          </span>
        </div>
        {product.featured && (
          <div className="absolute top-3 right-3">
            <span className="text-xs font-medium text-lime bg-background/85 backdrop-blur-sm border border-lime/30 rounded-full px-2 py-0.5">
              Featured
            </span>
          </div>
        )}
      </div>

      <div className="p-4 sm:p-5 flex flex-col flex-1">
        <h3 className="font-semibold text-foreground text-sm sm:text-base mb-1 leading-snug">
          <Link
            href={`/shop/${shop.slug}/product/${product.slug}`}
            className="text-inherit hover:underline"
          >
            {product.name}
          </Link>
        </h3>

        {product.story_context && (
          <p className="text-xs text-lime/70 italic leading-relaxed mb-2 line-clamp-2">{product.story_context}</p>
        )}
        {product.description && (
          <p className="text-xs text-foreground/50 leading-relaxed mb-3 line-clamp-2">{product.description}</p>
        )}

        {/* Size selector */}
        {sizes.length > 0 && (
          <div className="mb-3">
            <p className="text-xs text-foreground/40 mb-1.5">Size</p>
            <div className="flex flex-wrap gap-1.5">
              {sizes.map((size) => (
                <button
                  key={size}
                  onClick={() => selectVariant(size, selectedVariant?.color)}
                  className={`text-xs px-2.5 py-1 rounded-lg border transition-colors ${
                    selectedVariant?.size === size
                      ? 'bg-lime text-background border-lime font-semibold' :'text-foreground/60 border-border hover:border-lime/40'
                  }`}
                >
                  {size}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Color selector */}
        {colors.length > 0 && (
          <div className="mb-3">
            <p className="text-xs text-foreground/40 mb-1.5">Color</p>
            <div className="flex flex-wrap gap-1.5">
              {colors.map((color) => (
                <button
                  key={color}
                  onClick={() => selectVariant(selectedVariant?.size, color)}
                  className={`text-xs px-2.5 py-1 rounded-lg border transition-colors ${
                    selectedVariant?.color === color
                      ? 'bg-lime text-background border-lime font-semibold' :'text-foreground/60 border-border hover:border-lime/40'
                  }`}
                >
                  {color}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="mt-auto pt-3 border-t border-border flex items-center justify-between gap-3">
          <div>
            <span className="text-lg font-semibold text-foreground">₹{Number(displayPrice).toLocaleString('en-IN')}</span>
            {product.selling_price && product.price && product.selling_price < product.price && (
              <span className="text-xs text-foreground/35 line-through ml-1.5">₹{Number(product.price).toLocaleString('en-IN')}</span>
            )}
          </div>
          <button
            onClick={() => onAddToCart(product, hasVariants ? selectedVariant : undefined)}
            disabled={hasVariants && !selectedVariant}
            className={`text-xs font-semibold px-4 py-2 rounded-xl transition-all ${
              justAdded
                ? 'bg-lime/20 text-lime border border-lime/40' :'bg-lime text-background hover:bg-lime/90 hover:scale-105'
            } disabled:opacity-40 disabled:cursor-not-allowed`}
          >
            {justAdded ? '✓ Added' : 'Add to Cart'}
          </button>
        </div>
      </div>
    </div>
  );
}

function CartDrawer({
  items,
  shopSlug,
  onClose,
}: {
  items: ReturnType<typeof useCart>['items'];
  shopSlug: string;
  onClose: () => void;
}) {
  const { removeItem, updateQuantity, totalAmount } = useCart();

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-sm bg-background border-l border-border flex flex-col h-full shadow-2xl">
        <div className="flex items-center justify-between px-5 py-4 border-b border-border">
          <h3 className="font-semibold text-foreground text-sm">Your Cart</h3>
          <button onClick={onClose} className="text-foreground/40 hover:text-foreground transition-colors text-lg">✕</button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-3">
          {items.map((item) => {
            const price = item.variant?.priceOverride ?? item.price;
            const key = item.variant ? `${item.productId}__${item.variant.id}` : item.productId;
            return (
              <div key={key} className="flex gap-3 bg-card border border-border rounded-xl p-3">
                {item.mockupUrl ? (
                  <img src={item.mockupUrl} alt={item.productName} className="w-12 h-12 rounded-lg object-cover flex-shrink-0" />
                ) : (
                  <div className="w-12 h-12 rounded-lg bg-background border border-border flex items-center justify-center text-xl flex-shrink-0">🎁</div>
                )}
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium text-foreground truncate">{item.productName}</p>
                  {item.variant && (
                    <p className="text-xs text-foreground/40">{item.variant.variantName}</p>
                  )}
                  <p className="text-xs text-foreground/50">{item.shopName}</p>
                  <div className="flex items-center gap-2 mt-1.5">
                    <button
                      onClick={() => updateQuantity(item.productId, item.variant?.id, -1)}
                      className="w-5 h-5 rounded border border-border text-foreground/60 hover:text-foreground text-xs flex items-center justify-center"
                    >−</button>
                    <span className="text-xs text-foreground font-medium">{item.quantity}</span>
                    <button
                      onClick={() => updateQuantity(item.productId, item.variant?.id, 1)}
                      className="w-5 h-5 rounded border border-border text-foreground/60 hover:text-foreground text-xs flex items-center justify-center"
                    >+</button>
                    <span className="ml-auto text-xs font-semibold text-foreground">₹{(price * item.quantity).toLocaleString('en-IN')}</span>
                  </div>
                </div>
                <button
                  onClick={() => removeItem(item.productId, item.variant?.id)}
                  className="text-foreground/25 hover:text-red-400 transition-colors text-xs self-start mt-0.5"
                >✕</button>
              </div>
            );
          })}
        </div>

        <div className="px-5 py-4 border-t border-border space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm text-foreground/60">Total</span>
            <span className="text-base font-semibold text-foreground">₹{totalAmount.toLocaleString('en-IN')}</span>
          </div>
          <div className="bg-lime/10 border border-lime/20 rounded-xl px-3 py-2">
            <p className="text-xs text-lime font-medium">💰 Cash on Delivery</p>
            <p className="text-xs text-foreground/45 mt-0.5">Pay when your order arrives</p>
          </div>
          <Link
            href="/shop/checkout"
            onClick={onClose}
            className="block w-full bg-lime text-background font-semibold text-sm text-center py-3 rounded-xl hover:bg-lime/90 transition-colors"
          >
            Proceed to Checkout →
          </Link>
        </div>
      </div>
    </div>
  );
}
