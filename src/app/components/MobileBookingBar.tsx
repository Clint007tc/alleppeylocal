'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { FaWhatsapp } from 'react-icons/fa';

export default function MobileBookingBar() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setShow(true), 1200);
    return () => clearTimeout(timer);
  }, []);

  if (!show) return null;

  return (
    <div className="fixed bottom-0 left-0 right-0 z-40 lg:hidden bg-background/97 backdrop-blur-sm border-t border-border px-4 py-3 flex gap-3 shadow-[0_-4px_24px_rgba(124,58,237,0.3)]">
      <Link
        href="/morning-experience-detail"
        className="flex-1 text-white font-semibold text-sm py-3.5 rounded-xl text-center transition-all hover:scale-105 shadow-sm"
        style={{ background: 'linear-gradient(135deg, #7C3AED, #EC4899)' }}
      >
        Book Now
      </Link>
      <a
        href="https://wa.me/919774412301?text=Hi, I'd like to know more about Hidden Road Tours"
        target="_blank"
        rel="noopener noreferrer"
        className="border border-border text-foreground font-medium text-sm px-4 sm:px-5 py-3.5 rounded-xl flex items-center gap-1.5 hover:bg-foreground/5 transition-colors"
      >
        <FaWhatsapp size={18} className="text-lime" aria-hidden="true" />
        <span className="hidden xs:inline sm:inline">WhatsApp</span>
      </a>
    </div>
  );
}