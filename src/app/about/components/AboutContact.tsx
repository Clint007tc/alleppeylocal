import React from 'react';
import Link from 'next/link';
import { FaWhatsapp } from 'react-icons/fa';

export default function AboutContact() {
  return (
    <section id="contact" className="bg-card py-14 sm:py-16 md:py-20 px-4 sm:px-6 lg:px-8 relative overflow-hidden border-t border-border">
      <div className="absolute inset-0 hero-grain pointer-events-none" />
      <div className="absolute top-0 left-0 w-80 h-80 blob-green pointer-events-none opacity-40" />
      <div className="absolute bottom-0 right-0 w-64 h-64 blob-pink pointer-events-none opacity-30" />
      <div className="max-w-3xl mx-auto relative z-10 text-center">
        <span className="inline-block text-xs font-semibold uppercase tracking-widest text-lime border border-lime/30 rounded-full px-3 py-1 mb-5 sm:mb-6">
          Contact
        </span>
        <h2 className="font-fraunces text-2xl sm:text-3xl md:text-4xl text-foreground font-medium mb-3 sm:mb-4">
          Come find us in Alleppey.
        </h2>
        <p className="text-foreground/50 text-sm sm:text-base mb-2 sm:mb-3">
          Alappuzha, Kerala, India
        </p>
        <p className="text-foreground/40 text-sm mb-8 sm:mb-10">
          The fastest way to reach us is WhatsApp. A local host responds directly.
        </p>

        <div className="grid grid-cols-1 xs:grid-cols-2 sm:grid-cols-2 gap-3 sm:gap-4 max-w-md mx-auto mb-8 sm:mb-10">
          <a
            href="https://wa.me/919774412301"
            target="_blank"
            rel="noopener noreferrer"
            className="text-white font-semibold py-3.5 sm:py-4 rounded-2xl flex items-center justify-center gap-2 transition-all hover:scale-105 shadow-lg"
            style={{ background: 'linear-gradient(135deg, #7C3AED, #EC4899)' }}
          >
            <FaWhatsapp size={18} aria-hidden="true" /> Chat with a Local
          </a>
          <a
            href="mailto:hello@hiddenroadtour.com"
            className="border border-border text-foreground font-medium py-3.5 sm:py-4 rounded-2xl flex items-center justify-center gap-2 hover:bg-foreground/5 transition-all"
          >
            <span>✉️</span> Email Us
          </a>
        </div>

        <div className="flex items-center justify-center gap-4 sm:gap-6">
          <a href="#" className="text-foreground/40 hover:text-lime transition-colors text-sm">Instagram</a>
          <span className="text-foreground/20">·</span>
          <Link href="/faq" className="text-foreground/40 hover:text-lime transition-colors text-sm">FAQ</Link>
          <span className="text-foreground/20">·</span>
          <Link href="/#experiences" className="text-foreground/40 hover:text-lime transition-colors text-sm">Book Now</Link>
        </div>
      </div>
    </section>
  );
}