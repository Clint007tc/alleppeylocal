'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useCart } from '@/contexts/CartContext';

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

interface OrderConfirmation {
  orderReference: string;
  items: ReturnType<typeof useCart>['items'];
  total: number;
  address: string;
}

export default function CheckoutForm() {
  const { items, totalAmount, clearCart } = useCart();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [confirmation, setConfirmation] = useState<OrderConfirmation | null>(null);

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

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!items.length) return;
    setError('');
    setSubmitting(true);

    try {
      const orderItems = items.map((item) => ({
        productId: item.productId,
        quantity: item.quantity,
        shopId: item.shopId,
        productName: item.productName,
        productPrice: item.variant?.priceOverride ?? item.price,
        subtotal: (item.variant?.priceOverride ?? item.price) * item.quantity,
        variantId: item.variant?.id,
        variantSnapshot: item.variant
          ? {
              variantName: item.variant.variantName,
              size: item.variant.size,
              color: item.variant.color,
            }
          : null,
      }));

      const res = await fetch('/api/shop/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          items: orderItems,
          totalAmount,
          subtotal: totalAmount,
          currency: 'INR',
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data?.error ?? 'Failed to place order');

      setConfirmation({
        orderReference: data.orderReference,
        items: [...items],
        total: totalAmount,
        address: `${form.deliveryAddress}, ${form.deliveryCity}, ${form.deliveryState} — ${form.deliveryPincode}`,
      });
      clearCart();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Something went wrong. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (confirmation) {
    return (
      <div className="bg-card border border-border rounded-3xl p-8 sm:p-10">
        <div className="text-center mb-8">
          <div className="w-16 h-16 rounded-full bg-lime/20 border border-lime/30 flex items-center justify-center text-3xl mx-auto mb-5">
            ✓
          </div>
          <h2 className="font-fraunces text-2xl sm:text-3xl text-foreground font-medium mb-2">Order Placed!</h2>
          <p className="text-foreground/50 text-sm">Your order has been received. Pay in cash when it arrives.</p>
        </div>

        <div className="bg-background border border-border rounded-2xl p-5 mb-6">
          <div className="flex items-center justify-between mb-4">
            <span className="text-xs text-foreground/40 uppercase tracking-widest">Order Reference</span>
            <span className="text-base font-semibold text-lime font-mono">{confirmation.orderReference}</span>
          </div>

          <div className="space-y-2 mb-4">
            {confirmation.items.map((item, i) => {
              const price = item.variant?.priceOverride ?? item.price;
              return (
                <div key={i} className="flex items-center justify-between text-sm">
                  <div>
                    <span className="text-foreground/80">{item.productName}</span>
                    {item.variant && (
                      <span className="text-foreground/40 text-xs ml-1.5">({item.variant.variantName})</span>
                    )}
                    <span className="text-foreground/40 text-xs ml-1.5">× {item.quantity}</span>
                  </div>
                  <span className="text-foreground font-medium">₹{(price * item.quantity).toLocaleString('en-IN')}</span>
                </div>
              );
            })}
          </div>

          <div className="border-t border-border pt-3 flex items-center justify-between">
            <span className="text-sm text-foreground/60">Total (COD)</span>
            <span className="text-base font-semibold text-foreground">₹{confirmation.total.toLocaleString('en-IN')}</span>
          </div>
        </div>

        <div className="bg-lime/10 border border-lime/20 rounded-xl px-4 py-3 mb-6">
          <p className="text-xs font-semibold text-lime mb-1">📦 Delivery Address</p>
          <p className="text-xs text-foreground/60">{confirmation.address}</p>
        </div>

        <p className="text-xs text-foreground/40 text-center mb-6 leading-relaxed">
          Your product will be printed after this order is confirmed. You will be contacted on the phone number provided.
          Pay ₹{confirmation.total.toLocaleString('en-IN')} in cash when your order arrives.
        </p>

        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link
            href="/shop"
            className="text-sm font-semibold text-foreground border border-border px-6 py-3 rounded-2xl hover:bg-foreground/5 transition-colors text-center"
          >
            Continue Shopping
          </Link>
          <Link
            href="/"
            className="text-sm font-semibold text-background px-6 py-3 rounded-2xl transition-colors text-center"
            style={{ background: 'linear-gradient(135deg, #7C3AED, #EC4899)' }}
          >
            Back to Home
          </Link>
        </div>
      </div>
    );
  }

  if (!items.length) {
    return (
      <div className="text-center py-16 bg-card border border-border rounded-3xl">
        <div className="text-4xl mb-3 opacity-20">🛒</div>
        <p className="text-foreground/40 text-sm mb-4">Your cart is empty.</p>
        <Link href="/shop" className="text-sm text-lime hover:underline">Browse Heritage Collections →</Link>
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
            {items.map((item, i) => {
              const price = item.variant?.priceOverride ?? item.price;
              return (
                <div key={i} className="flex items-start gap-3">
                  {item.mockupUrl ? (
                    <img src={item.mockupUrl} alt={item.productName} className="w-9 h-9 rounded-lg object-cover flex-shrink-0 border border-border" />
                  ) : (
                    <div className="w-9 h-9 rounded-lg bg-background border border-border flex items-center justify-center text-sm flex-shrink-0">🎁</div>
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium text-foreground truncate">{item.productName}</p>
                    {item.variant && (
                      <p className="text-xs text-foreground/40">{item.variant.variantName}</p>
                    )}
                    <p className="text-xs text-foreground/40">Qty: {item.quantity}</p>
                  </div>
                  <span className="text-xs font-semibold text-foreground flex-shrink-0">
                    ₹{(price * item.quantity).toLocaleString('en-IN')}
                  </span>
                </div>
              );
            })}
          </div>
          <div className="border-t border-border pt-3 flex items-center justify-between mb-3">
            <span className="text-sm text-foreground/60">Total</span>
            <span className="text-base font-semibold text-foreground">₹{totalAmount.toLocaleString('en-IN')}</span>
          </div>
          <div className="bg-lime/10 border border-lime/20 rounded-xl px-3 py-2.5">
            <p className="text-xs text-lime font-medium">💰 Cash on Delivery</p>
            <p className="text-xs text-foreground/50 mt-0.5">Pay ₹{totalAmount.toLocaleString('en-IN')} when your order arrives</p>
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
            <h3 className="font-semibold text-foreground text-sm">Contact Details</h3>
            <div>
              <label className="block text-xs text-foreground/50 mb-1.5">Full Name *</label>
              <input
                type="text" name="customerName" value={form.customerName} onChange={handleChange} required
                placeholder="Your full name"
                className="w-full bg-background border border-border rounded-xl px-4 py-2.5 text-sm text-foreground placeholder-foreground/30 focus:outline-none focus:border-lime/50 transition-colors"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-foreground/50 mb-1.5">Email *</label>
                <input
                  type="email" name="customerEmail" value={form.customerEmail} onChange={handleChange} required
                  placeholder="you@example.com"
                  className="w-full bg-background border border-border rounded-xl px-4 py-2.5 text-sm text-foreground placeholder-foreground/30 focus:outline-none focus:border-lime/50 transition-colors"
                />
              </div>
              <div>
                <label className="block text-xs text-foreground/50 mb-1.5">Mobile Number *</label>
                <input
                  type="tel" name="customerPhone" value={form.customerPhone} onChange={handleChange} required
                  placeholder="+91 98765 43210"
                  className="w-full bg-background border border-border rounded-xl px-4 py-2.5 text-sm text-foreground placeholder-foreground/30 focus:outline-none focus:border-lime/50 transition-colors"
                />
              </div>
            </div>
          </div>

          <div className="bg-card border border-border rounded-2xl p-5 sm:p-6 space-y-4">
            <h3 className="font-semibold text-foreground text-sm">Shipping Address</h3>
            <div>
              <label className="block text-xs text-foreground/50 mb-1.5">Street Address *</label>
              <input
                type="text" name="deliveryAddress" value={form.deliveryAddress} onChange={handleChange} required
                placeholder="House / Flat / Street"
                className="w-full bg-background border border-border rounded-xl px-4 py-2.5 text-sm text-foreground placeholder-foreground/30 focus:outline-none focus:border-lime/50 transition-colors"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs text-foreground/50 mb-1.5">City *</label>
                <input
                  type="text" name="deliveryCity" value={form.deliveryCity} onChange={handleChange} required
                  placeholder="City"
                  className="w-full bg-background border border-border rounded-xl px-4 py-2.5 text-sm text-foreground placeholder-foreground/30 focus:outline-none focus:border-lime/50 transition-colors"
                />
              </div>
              <div>
                <label className="block text-xs text-foreground/50 mb-1.5">State *</label>
                <input
                  type="text" name="deliveryState" value={form.deliveryState} onChange={handleChange} required
                  placeholder="State"
                  className="w-full bg-background border border-border rounded-xl px-4 py-2.5 text-sm text-foreground placeholder-foreground/30 focus:outline-none focus:border-lime/50 transition-colors"
                />
              </div>
              <div>
                <label className="block text-xs text-foreground/50 mb-1.5">PIN Code *</label>
                <input
                  type="text" name="deliveryPincode" value={form.deliveryPincode} onChange={handleChange} required
                  placeholder="688001"
                  className="w-full bg-background border border-border rounded-xl px-4 py-2.5 text-sm text-foreground placeholder-foreground/30 focus:outline-none focus:border-lime/50 transition-colors"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs text-foreground/50 mb-1.5">Delivery Notes (optional)</label>
              <textarea
                name="deliveryNotes" value={form.deliveryNotes} onChange={handleChange}
                placeholder="Landmark, special instructions…"
                rows={2}
                className="w-full bg-background border border-border rounded-xl px-4 py-2.5 text-sm text-foreground placeholder-foreground/30 focus:outline-none focus:border-lime/50 transition-colors resize-none"
              />
            </div>
          </div>

          <div className="bg-lime/10 border border-lime/20 rounded-2xl p-4 flex items-center gap-3">
            <span className="text-2xl">💰</span>
            <div>
              <p className="text-sm font-semibold text-foreground">Cash on Delivery</p>
              <p className="text-xs text-foreground/50">No online payment required. Pay ₹{totalAmount.toLocaleString('en-IN')} in cash when your order arrives.</p>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full bg-lime text-background font-semibold text-sm py-4 rounded-2xl hover:bg-lime/90 transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {submitting ? 'Placing Order…' : `Place Order — ₹${totalAmount.toLocaleString('en-IN')} COD`}
          </button>
        </form>
      </div>
    </div>
  );
}
