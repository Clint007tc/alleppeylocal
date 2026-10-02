import React, { Suspense } from 'react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import CheckoutForm from './components/CheckoutForm';

export const metadata = {
  title: 'Checkout — Hidden Road Tours Heritage Collections',
  description: 'Complete your order. Cash on Delivery — pay when your order arrives.',
};

export default function CheckoutPage() {
  return (
    <>
      <Header />
      <main className="min-h-screen bg-background pt-24 sm:pt-28 pb-16">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-8">
            <span className="inline-block text-xs font-semibold uppercase tracking-widest text-lime border border-lime/30 rounded-full px-3 py-1 mb-4">
              Checkout
            </span>
            <h1 className="font-fraunces text-3xl sm:text-4xl text-foreground font-medium">
              Complete Your Order
            </h1>
            <p className="text-foreground/50 text-sm mt-2">Cash on Delivery — pay when your order arrives at your door. No advance payment required.</p>
          </div>
          <Suspense fallback={<div className="text-foreground/40 text-sm">Loading checkout…</div>}>
            <CheckoutForm />
          </Suspense>
        </div>
      </main>
      <Footer />
    </>
  );
}
