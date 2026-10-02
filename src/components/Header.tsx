'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import Icon from '@/components/ui/AppIcon';
import { FaWhatsapp } from 'react-icons/fa';

const navLinks = [
  { label: 'Experiences', href: '/#experiences' },
  { label: 'Our Hosts', href: '/#hosts' },
  { label: 'Local Market', href: '/shop' },
  { label: 'Our Story', href: '/about' },
  { label: 'Gallery', href: '/gallery' },
  { label: 'Private', href: '/private-experiences' },
  { label: 'FAQ', href: '/faq' },
];

export default function Header() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 60);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (menuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => { document.body.style.overflow = ''; };
  }, [menuOpen]);

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
          isScrolled
            ? 'bg-background/95 backdrop-blur-md border-b border-border shadow-[0_2px_24px_rgba(124,58,237,0.2)]'
            : 'bg-transparent'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-14 sm:h-16 lg:h-20">
            {/* Logo */}
            <Link href="/" className="flex items-center flex-shrink-0 group" aria-label="Hidden Road Tours — Home">
              {/* Desktop / Tablet: full logo image */}
              <Image
                src="/assets/images/ChatGPT_Image_Sep_25__2026__01_02_14_AM-1790278366080.png"
                alt="Hidden Road Tours"
                width={160}
                height={56}
                className="hidden sm:block object-contain transition-transform duration-300 group-hover:scale-105"
                style={{ maxHeight: '52px', width: 'auto' }}
                priority
              />
              {/* Mobile: compact logo (square crop of emblem area) */}
              <Image
                src="/assets/images/ChatGPT_Image_Sep_25__2026__01_02_14_AM-1790278366080.png"
                alt="Hidden Road Tours"
                width={40}
                height={40}
                className="block sm:hidden object-contain transition-transform duration-300 group-hover:scale-105"
                style={{ maxHeight: '40px', width: 'auto' }}
                priority
              />
            </Link>

            {/* Desktop Nav */}
            <nav className="hidden lg:flex items-center gap-5 xl:gap-7">
              {navLinks?.map((link) => (
                <Link
                  key={link?.label}
                  href={link?.href}
                  className="text-sm font-medium text-foreground/60 hover:text-foreground transition-colors relative group"
                >
                  {link?.label}
                  <span className="absolute -bottom-0.5 left-0 w-0 h-px bg-lime group-hover:w-full transition-all duration-300" />
                </Link>
              ))}
            </nav>

            {/* CTAs */}
            <div className="hidden lg:flex items-center gap-3 xl:gap-4">
              <a
                href="https://wa.me/919774412301"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 text-sm font-medium text-foreground/50 hover:text-foreground transition-colors"
              >
                <FaWhatsapp size={18} className="text-lime" aria-hidden="true" />
                WhatsApp
              </a>
              <Link
                href="/#booking"
                className="relative overflow-hidden font-semibold text-sm px-5 py-2.5 rounded-full transition-all duration-300 hover:scale-105 tracking-wide text-background"
                style={{ background: 'linear-gradient(135deg, #7C3AED, #EC4899)' }}
              >
                BOOK NOW
              </Link>
            </div>

            {/* Mobile Menu Button */}
            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className="lg:hidden p-2 text-foreground rounded-lg hover:bg-foreground/10 transition-colors"
              aria-label="Toggle menu"
            >
              <Icon name={menuOpen ? 'XIcon' : 'MenuIcon'} size={22} />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Menu Overlay */}
      {menuOpen && (
        <div
          className="fixed inset-0 z-40 bg-background/98 backdrop-blur-lg lg:hidden flex flex-col"
          onClick={() => setMenuOpen(false)}
        >
          <div
            className="flex flex-col h-full px-5 sm:px-8 pt-20 sm:pt-24 pb-8 safe-area-bottom"
            onClick={(e) => e?.stopPropagation()}
          >
            <nav className="flex flex-col gap-0.5 flex-1">
              {navLinks?.map((link, i) => (
                <Link
                  key={link?.label}
                  href={link?.href}
                  onClick={() => setMenuOpen(false)}
                  className="text-xl sm:text-2xl font-fraunces font-medium text-foreground py-3.5 border-b border-border hover:text-lime transition-colors flex items-center justify-between group"
                  style={{ animationDelay: `${i * 60}ms` }}
                >
                  {link?.label}
                  <span className="text-foreground/20 group-hover:text-lime transition-colors text-base">→</span>
                </Link>
              ))}
            </nav>
            <div className="flex flex-col gap-3 mt-8 pb-safe">
              <Link
                href="/#booking"
                onClick={() => setMenuOpen(false)}
                className="w-full font-semibold text-base py-4 rounded-2xl text-center tracking-wide text-white"
                style={{ background: 'linear-gradient(135deg, #7C3AED, #EC4899)' }}
              >
                BOOK NOW
              </Link>
              <a
                href="https://wa.me/919774412301"
                target="_blank"
                rel="noopener noreferrer"
                className="w-full border border-border text-foreground font-medium text-base py-4 rounded-2xl text-center flex items-center justify-center gap-2 hover:bg-foreground/5 transition-colors"
              >
                <FaWhatsapp size={20} className="text-lime" aria-hidden="true" />
                WhatsApp Us
              </a>
            </div>
          </div>
        </div>
      )}
    </>
  );
}