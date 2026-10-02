'use client';

import React, { useState, useEffect } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';

interface CartItemData {
  productId: string;
  quantity: number;
}

interface ProductDetail {
  id: string;
  name: string;
  price: number;
  currency: string;
  category: string;
  shop_id: string;
  shop_name?: string;
  shop_slug?: string;
}

interface OrderForm {
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  deliveryAddress: string;
  deliveryCity: string;
  deliveryState: string;
  deliveryPincode: string;
  deliveryNotes: string;
}

export default function CheckoutForm() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const [products, setProducts] = useState<ProductDetail[]>([]);
  const [cartItems, setCartItems] = useState<CartItemData[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [orderRef, setOrderRef] = useState('');

  const [form, setForm] = useState<OrderForm>({
    customerName: '',
    customerEmail: '',
    customerPhone: '',
    deliveryAddress: '',
    deliveryCity: '',
    deliveryState: 'Kerala',
    deliveryPincode: '',
    deliveryNotes: '',
  });

  useEffect(() => {
    const itemsParam = searchParams?.get('items');
    const shopParam = searchParams?.get('shop');
    if (!itemsParam || !shopParam) {
      setLoading(false);
      return;
    }
    try {
      const parsed: CartItemData[] = JSON.parse(decodeURIComponent(itemsParam));
      setCartItems(parsed);
      const ids = parsed.map((i) => i.productId).join(',');
      fetch(`/api/shop/products?ids=${ids}&shop=${shopParam}`)
        .then((r) => r.json())
        .then((data) => {
          setProducts(data?.products ?? []);
          setLoading(false);
        })
        .catch(() => {
          setError('Failed to load product details.');
          setLoading(false);
        });
    } catch {
      setError('Invalid cart data.');
      setLoading(false);
    }
  }, [searchParams]);

  const getProduct = (id: string) => products.find((p) => p.id === id);

  const cartTotal = cartItems.reduce((sum, item) => {
    const p = getProduct(item.productId);
    return sum + (p ? p.price * item.quantity : 0);
  }, 0);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const res = await fetch('/api/shop/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          items: cartItems.map((item) => {
            const p = getProduct(item.productId);
            return {
              productId: item.productId,
              quantity: item.quantity,
              shopId: p?.shop_id,
              productName: p?.name,
              productPrice: p?.price,
              subtotal: (p?.price ?? 0) * item.quantity,
            };
          }),
          totalAmount: cartTotal,
          currency: 'INR',
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data?.error ?? 'Failed to place order');
      setOrderRef(data?.orderReference);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Something went wrong. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <div className="text-foreground/40 text-sm py-8">Loading your cart…</div>;
  }

  if (orderRef) {
    return (
      <div className="bg-card border border-border rounded-3xl p-8 sm:p-10 text-center">
        <div className="w-16 h-16 rounded-full bg-lime/20 border border-lime/30 flex items-center justify-center text-3xl mx-auto mb-6">
          ✓
        </div>
        <h2 className="font-fraunces text-2xl sm:text-3xl text-foreground font-medium mb-3">Order Placed!</h2>
        <p className="text-foreground/60 text-sm mb-2">Your order reference is:</p>
        <p className="text-xl font-semibold text-lime mb-6 font-mono">{orderRef}</p>
        <p className="text-foreground/50 text-sm leading-relaxed mb-8 max-w-md mx-auto">
          You will receive a confirmation on your phone. Pay in cash when your order arrives — usually within 7–10 working days.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link
            href="/shop"
            className="text-sm font-semibold text-foreground border border-border px-6 py-3 rounded-2xl hover:bg-foreground/5 transition-colors"
          >
            Continue Shopping
          </Link>
          <Link
            href="/"
            className="text-sm font-semibold text-background px-6 py-3 rounded-2xl transition-colors"
            style={{ background: 'linear-gradient(135deg, #7C3AED, #EC4899)' }}
          >
            Back to Home
          </Link>
        </div>
      </div>
    );
  }

  if (!cartItems.length || !products.length) {
    return (
      <div className="text-center py-12">
        <p className="text-foreground/40 text-sm mb-4">Your cart is empty.</p>
        <Link href="/shop" className="text-sm text-lime hover:underline">Browse the Local Market →</Link>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
      {/* Order summary */}
      <div className="lg:col-span-2 order-2 lg:order-1">
        <div className="bg-card border border-border rounded-2xl p-5 sticky top-24">
          <h3 className="font-semibold text-foreground text-sm mb-4">Order Summary</h3>
          <div className="space-y-3 mb-4">
            {cartItems?.map((item) => {
              const p = getProduct(item.productId);
              if (!p) return null;
              return (
                <div key={item.productId} className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-lg bg-background border border-border flex items-center justify-center text-sm flex-shrink-0">
                    {p.category === 'spices' ? '🌿' : p.category === 'coir' ? '🧺' : p.category === 'pottery' ? '🏺' : '🎁'}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium text-foreground truncate">{p.name}</p>
                    <p className="text-xs text-foreground/40">Qty: {item.quantity}</p>
                  </div>
                  <span className="text-xs font-semibold text-foreground flex-shrink-0">
                    ₹{(p.price * item.quantity).toLocaleString('en-IN')}
                  </span>
                </div>
              );
            })}
          </div>
          <div className="border-t border-border pt-3 flex items-center justify-between">
            <span className="text-sm text-foreground/60">Total</span>
            <span className="text-base font-semibold text-foreground">₹{cartTotal.toLocaleString('en-IN')}</span>
          </div>
          <div className="mt-3 bg-lime/10 border border-lime/20 rounded-xl px-3 py-2.5">
            <p className="text-xs text-lime font-medium">💰 Cash on Delivery</p>
            <p className="text-xs text-foreground/50 mt-0.5">Pay ₹{cartTotal.toLocaleString('en-IN')} when your order arrives</p>
          </div>
        </div>
      </div>

      {/* Checkout form */}
      <div className="lg:col-span-3 order-1 lg:order-2">
        <form onSubmit={handleSubmit} className="space-y-5">
          {error && (
            <div className="bg-red-950/50 border border-red-800 rounded-xl px-4 py-3 text-red-400 text-sm">
              {error}
            </div>
          )}

          <div className="bg-card border border-border rounded-2xl p-5 sm:p-6 space-y-4">
            <h3 className="font-semibold text-foreground text-sm mb-1">Contact Details</h3>

            <div>
              <label className="block text-xs text-foreground/50 mb-1.5">Full Name *</label>
              <input
                type="text"
                name="customerName"
                value={form.customerName}
                onChange={handleChange}
                required
                placeholder="Your full name"
                className="w-full bg-background border border-border rounded-xl px-4 py-2.5 text-sm text-foreground placeholder-foreground/30 focus:outline-none focus:border-lime/50 transition-colors"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-foreground/50 mb-1.5">Email *</label>
                <input
                  type="email"
                  name="customerEmail"
                  value={form.customerEmail}
                  onChange={handleChange}
                  required
                  placeholder="you@example.com"
                  className="w-full bg-background border border-border rounded-xl px-4 py-2.5 text-sm text-foreground placeholder-foreground/30 focus:outline-none focus:border-lime/50 transition-colors"
                />
              </div>
              <div>
                <label className="block text-xs text-foreground/50 mb-1.5">Phone *</label>
                <input
                  type="tel"
                  name="customerPhone"
                  value={form.customerPhone}
                  onChange={handleChange}
                  required
                  placeholder="+91 98765 43210"
                  className="w-full bg-background border border-border rounded-xl px-4 py-2.5 text-sm text-foreground placeholder-foreground/30 focus:outline-none focus:border-lime/50 transition-colors"
                />
              </div>
            </div>
          </div>

          <div className="bg-card border border-border rounded-2xl p-5 sm:p-6 space-y-4">
            <h3 className="font-semibold text-foreground text-sm mb-1">Delivery Address</h3>

            <div>
              <label className="block text-xs text-foreground/50 mb-1.5">Street Address *</label>
              <textarea
                name="deliveryAddress"
                value={form.deliveryAddress}
                onChange={handleChange}
                required
                rows={2}
                placeholder="House/flat number, street, area"
                className="w-full bg-background border border-border rounded-xl px-4 py-2.5 text-sm text-foreground placeholder-foreground/30 focus:outline-none focus:border-lime/50 transition-colors resize-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs text-foreground/50 mb-1.5">City *</label>
                <input
                  type="text"
                  name="deliveryCity"
                  value={form.deliveryCity}
                  onChange={handleChange}
                  required
                  placeholder="City"
                  className="w-full bg-background border border-border rounded-xl px-4 py-2.5 text-sm text-foreground placeholder-foreground/30 focus:outline-none focus:border-lime/50 transition-colors"
                />
              </div>
              <div>
                <label className="block text-xs text-foreground/50 mb-1.5">State *</label>
                <input
                  type="text"
                  name="deliveryState"
                  value={form.deliveryState}
                  onChange={handleChange}
                  required
                  placeholder="State"
                  className="w-full bg-background border border-border rounded-xl px-4 py-2.5 text-sm text-foreground placeholder-foreground/30 focus:outline-none focus:border-lime/50 transition-colors"
                />
              </div>
              <div>
                <label className="block text-xs text-foreground/50 mb-1.5">Pincode *</label>
                <input
                  type="text"
                  name="deliveryPincode"
                  value={form.deliveryPincode}
                  onChange={handleChange}
                  required
                  placeholder="6-digit pincode"
                  pattern="[0-9]{6}"
                  className="w-full bg-background border border-border rounded-xl px-4 py-2.5 text-sm text-foreground placeholder-foreground/30 focus:outline-none focus:border-lime/50 transition-colors"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs text-foreground/50 mb-1.5">Delivery Notes (optional)</label>
              <input
                type="text"
                name="deliveryNotes"
                value={form.deliveryNotes}
                onChange={handleChange}
                placeholder="Landmark, gate code, etc."
                className="w-full bg-background border border-border rounded-xl px-4 py-2.5 text-sm text-foreground placeholder-foreground/30 focus:outline-none focus:border-lime/50 transition-colors"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full font-semibold text-sm py-4 rounded-2xl text-background transition-all disabled:opacity-60 disabled:cursor-not-allowed"
            style={{ background: 'linear-gradient(135deg, #7C3AED, #EC4899)' }}
          >
            {submitting ? 'Placing Order…' : `Place Order — ₹${cartTotal.toLocaleString('en-IN')} COD`}
          </button>

          <p className="text-xs text-foreground/30 text-center">
            By placing this order you agree to pay in cash on delivery. No advance payment required.
          </p>
        </form>
      </div>
    </div>
  );
}
