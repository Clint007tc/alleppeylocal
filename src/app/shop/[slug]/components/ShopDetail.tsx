'use client';

import React, { useState } from 'react';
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
  owner_story?: string;
  image_url?: string;
  cover_image_url?: string;
  linked_experience_slug?: string;
}

interface Product {
  id: string;
  shop_id: string;
  name: string;
  description?: string;
  heritage_note?: string;
  price: number;
  currency: string;
  category: string;
  image_url?: string;
  stock_available: boolean;
}

interface CartItem {
  product: Product;
  quantity: number;
}

interface Props {
  shop: Shop;
  products: Product[];
}

const categoryLabel: Record<string, string> = {
  textiles: 'Textiles',
  spices: 'Spices',
  handicrafts: 'Handicrafts',
  coir: 'Coir',
  pottery: 'Pottery',
  food: 'Food',
  art: 'Art',
  other: 'Other',
};

export default function ShopDetail({ shop, products }: Props) {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [showCart, setShowCart] = useState(false);

  const addToCart = (product: Product) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.product.id === product.id);
      if (existing) {
        return prev.map((i) => i.product.id === product.id ? { ...i, quantity: i.quantity + 1 } : i);
      }
      return [...prev, { product, quantity: 1 }];
    });
  };

  const removeFromCart = (productId: string) => {
    setCart((prev) => prev.filter((i) => i.product.id !== productId));
  };

  const updateQty = (productId: string, delta: number) => {
    setCart((prev) =>
      prev.map((i) => {
        if (i.product.id !== productId) return i;
        const newQty = i.quantity + delta;
        return newQty <= 0 ? null : { ...i, quantity: newQty };
      }).filter(Boolean) as CartItem[]
    );
  };

  const cartTotal = cart.reduce((sum, i) => sum + i.product.price * i.quantity, 0);
  const cartCount = cart.reduce((sum, i) => sum + i.quantity, 0);

  const cartQuery = encodeURIComponent(JSON.stringify(
    cart.map((i) => ({ productId: i.product.id, quantity: i.quantity }))
  ));

  return (
    <>
      {/* Hero */}
      <div className="bg-background pt-24 sm:pt-28 pb-0 relative overflow-hidden border-b border-border">
        <div className="absolute inset-0 hero-grain pointer-events-none" />
        <div className="absolute top-0 left-0 w-96 h-96 blob-green pointer-events-none opacity-40" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-10 relative z-10">
          {/* Breadcrumb */}
          <div className="flex items-center gap-2 text-xs text-foreground/40 mb-6">
            <Link href="/shop" className="hover:text-foreground transition-colors">Local Market</Link>
            <span>/</span>
            <span className="text-foreground/60">{shop?.name}</span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-16 items-start">
            {/* Left: shop info */}
            <div>
              {shop?.location && (
                <p className="text-xs text-foreground/40 uppercase tracking-widest mb-3">{shop.location}</p>
              )}
              <h1 className="font-fraunces text-3xl sm:text-4xl md:text-5xl text-foreground font-medium leading-tight mb-3">
                {shop?.name}
              </h1>
              {shop?.tagline && (
                <p className="text-base sm:text-lg text-foreground/60 italic mb-6">
                  &ldquo;{shop.tagline}&rdquo;
                </p>
              )}
              {shop?.story && (
                <p className="text-sm sm:text-base text-foreground/60 leading-relaxed mb-6">
                  {shop.story}
                </p>
              )}
              <div className="flex flex-wrap gap-3">
                {shop?.founded_year && (
                  <span className="text-xs font-medium text-foreground/50 border border-border rounded-full px-3 py-1.5">
                    Est. {shop.founded_year}
                  </span>
                )}
                {shop?.linked_experience_slug && (
                  <Link
                    href={`/${shop.linked_experience_slug}-experience-detail`}
                    className="text-xs font-medium text-lime border border-lime/30 rounded-full px-3 py-1.5 hover:bg-lime/10 transition-colors"
                  >
                    Seen on {shop.linked_experience_slug === 'morning' ? 'Morning' : 'Evening'} Experience →
                  </Link>
                )}
              </div>
            </div>

            {/* Right: cover image */}
            <div className="relative h-56 sm:h-72 lg:h-80 rounded-2xl overflow-hidden bg-gradient-to-br from-forest-deep to-dark-card">
              {shop?.cover_image_url ? (
                <img
                  src={shop.cover_image_url}
                  alt={`${shop.name} workshop`}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="absolute inset-0 flex items-center justify-center text-7xl opacity-20">🏺</div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Heritage section */}
      {shop?.heritage && (
        <div className="bg-card border-b border-border">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
            <div className="max-w-3xl">
              <span className="text-xs font-semibold uppercase tracking-widest text-lime mb-3 block">Heritage</span>
              <p className="text-sm sm:text-base text-foreground/60 leading-relaxed">{shop.heritage}</p>
            </div>
          </div>
        </div>
      )}

      {/* Owner story */}
      {shop?.owner_name && shop?.owner_story && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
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

      {/* Products */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        <div className="flex items-center justify-between mb-6">
          <h2 className="font-fraunces text-2xl sm:text-3xl text-foreground font-medium">
            Products
          </h2>
          {cartCount > 0 && (
            <button
              onClick={() => setShowCart(true)}
              className="flex items-center gap-2 bg-lime text-background font-semibold text-sm px-4 py-2 rounded-full hover:bg-lime/90 transition-colors"
            >
              <span>Cart ({cartCount})</span>
              <span>₹{cartTotal.toLocaleString('en-IN')}</span>
            </button>
          )}
        </div>

        {products?.length === 0 ? (
          <p className="text-foreground/40 text-sm">No products available yet.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 lg:gap-6">
            {products?.map((product) => {
              const inCart = cart.find((i) => i.product.id === product.id);
              return (
                <div
                  key={product?.id}
                  className="bg-card border border-border rounded-2xl overflow-hidden flex flex-col"
                >
                  {/* Product image */}
                  <div className="h-44 bg-gradient-to-br from-forest-deep/50 to-dark-card relative overflow-hidden">
                    {product?.image_url ? (
                      <img
                        src={product.image_url}
                        alt={product.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="absolute inset-0 flex items-center justify-center text-4xl opacity-20">
                        {product.category === 'spices' ? '🌿' : product.category === 'coir' ? '🧺' : product.category === 'pottery' ? '🏺' : '🎁'}
                      </div>
                    )}
                    <div className="absolute top-3 left-3">
                      <span className="text-xs font-medium text-foreground/60 bg-background/80 backdrop-blur-sm border border-border rounded-full px-2 py-0.5">
                        {categoryLabel[product?.category] ?? product?.category}
                      </span>
                    </div>
                    {!product?.stock_available && (
                      <div className="absolute inset-0 bg-background/60 flex items-center justify-center">
                        <span className="text-xs font-semibold text-foreground/60 bg-background border border-border rounded-full px-3 py-1">Out of Stock</span>
                      </div>
                    )}
                  </div>

                  {/* Product info */}
                  <div className="p-4 sm:p-5 flex flex-col flex-1">
                    <h3 className="font-semibold text-foreground text-sm sm:text-base mb-1 leading-snug">{product?.name}</h3>
                    {product?.description && (
                      <p className="text-xs sm:text-sm text-foreground/50 leading-relaxed mb-3 line-clamp-2">{product.description}</p>
                    )}
                    {product?.heritage_note && (
                      <p className="text-xs text-lime/70 italic leading-relaxed mb-3 line-clamp-2">{product.heritage_note}</p>
                    )}

                    <div className="mt-auto flex items-center justify-between pt-3 border-t border-border">
                      <div>
                        <span className="text-lg font-semibold text-foreground">
                          ₹{Number(product?.price).toLocaleString('en-IN')}
                        </span>
                        <span className="text-xs text-foreground/40 ml-1">COD</span>
                      </div>

                      {product?.stock_available ? (
                        inCart ? (
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => updateQty(product.id, -1)}
                              className="w-7 h-7 rounded-full border border-border text-foreground/60 hover:text-foreground hover:border-foreground/40 transition-colors flex items-center justify-center text-sm"
                            >
                              −
                            </button>
                            <span className="text-sm font-semibold text-foreground w-4 text-center">{inCart.quantity}</span>
                            <button
                              onClick={() => updateQty(product.id, 1)}
                              className="w-7 h-7 rounded-full border border-lime/40 text-lime hover:bg-lime/10 transition-colors flex items-center justify-center text-sm"
                            >
                              +
                            </button>
                          </div>
                        ) : (
                          <button
                            onClick={() => addToCart(product)}
                            className="text-xs font-semibold text-background bg-lime hover:bg-lime/90 px-3 py-1.5 rounded-full transition-colors"
                          >
                            Add to Cart
                          </button>
                        )
                      ) : (
                        <span className="text-xs text-foreground/30">Unavailable</span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Cart Drawer */}
      {showCart && (
        <div className="fixed inset-0 z-50 flex">
          <div className="flex-1 bg-background/60 backdrop-blur-sm" onClick={() => setShowCart(false)} />
          <div className="w-full max-w-md bg-card border-l border-border flex flex-col h-full overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-border">
              <h3 className="font-fraunces text-lg text-foreground">Your Cart</h3>
              <button onClick={() => setShowCart(false)} className="text-foreground/40 hover:text-foreground transition-colors text-xl">×</button>
            </div>

            <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
              {cart?.map((item) => (
                <div key={item?.product?.id} className="flex gap-3 items-start">
                  <div className="w-12 h-12 rounded-lg bg-background border border-border flex items-center justify-center text-xl flex-shrink-0">
                    {item.product.category === 'spices' ? '🌿' : item.product.category === 'coir' ? '🧺' : item.product.category === 'pottery' ? '🏺' : '🎁'}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-foreground truncate">{item?.product?.name}</p>
                    <p className="text-xs text-foreground/50">₹{Number(item?.product?.price).toLocaleString('en-IN')} × {item?.quantity}</p>
                  </div>
                  <div className="flex items-center gap-1.5 flex-shrink-0">
                    <button onClick={() => updateQty(item.product.id, -1)} className="w-6 h-6 rounded-full border border-border text-foreground/60 hover:text-foreground transition-colors flex items-center justify-center text-xs">−</button>
                    <span className="text-xs font-semibold text-foreground w-4 text-center">{item?.quantity}</span>
                    <button onClick={() => updateQty(item.product.id, 1)} className="w-6 h-6 rounded-full border border-lime/40 text-lime hover:bg-lime/10 transition-colors flex items-center justify-center text-xs">+</button>
                    <button onClick={() => removeFromCart(item.product.id)} className="w-6 h-6 rounded-full text-foreground/30 hover:text-red-400 transition-colors flex items-center justify-center text-xs ml-1">✕</button>
                  </div>
                </div>
              ))}
            </div>

            <div className="px-5 py-4 border-t border-border">
              <div className="flex items-center justify-between mb-4">
                <span className="text-sm text-foreground/60">Total</span>
                <span className="text-lg font-semibold text-foreground">₹{cartTotal.toLocaleString('en-IN')}</span>
              </div>
              <p className="text-xs text-foreground/40 mb-4">Cash on Delivery — Pay when your order arrives</p>
              <Link
                href={`/shop/checkout?shop=${shop?.slug}&items=${cartQuery}`}
                className="block w-full text-center font-semibold text-sm py-3 rounded-2xl text-background transition-all"
                style={{ background: 'linear-gradient(135deg, #7C3AED, #EC4899)' }}
              >
                Place Order →
              </Link>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
