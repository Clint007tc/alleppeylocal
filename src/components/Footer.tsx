import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import Icon from '@/components/ui/AppIcon';
import { FaWhatsapp } from 'react-icons/fa';

const footerLinks = {
  experiences: [
    { label: 'Morning Experience', href: '/morning-experience-detail' },
    { label: 'Evening Experience', href: '/evening-experience-detail' },
    { label: 'Private Experiences', href: '/private-experiences' },
    { label: 'Book Now', href: '/#experiences' },
  ],
  explore: [
    { label: 'Our Hosts', href: '/about#hosts' },
    { label: 'Gallery', href: '/gallery' },
    { label: 'Our Story', href: '/about' },
    { label: 'Local Market', href: '/shop' },
  ],
  info: [
    { label: 'FAQ', href: '/faq' },
    { label: 'Terms', href: '/terms' },
    { label: 'Privacy', href: '/privacy' },
    { label: 'Cancellation Policy', href: '/cancellation-policy' },
  ],
};

export default function Footer() {
  return (
    <footer className="bg-card text-foreground pt-14 sm:pt-16 pb-8 rounded-t-5xl relative overflow-hidden border-t border-border">
      <div className="absolute inset-0 hero-grain pointer-events-none" />
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-48 h-px" style={{ background: 'linear-gradient(to right, transparent, #7C3AED, #EC4899, transparent)' }} />
      <div className="absolute top-0 left-0 w-96 h-96 blob-green pointer-events-none opacity-30" />
      <div className="absolute bottom-0 right-0 w-64 h-64 blob-pink pointer-events-none opacity-20" />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Top Row */}
        <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-5 gap-8 sm:gap-10 mb-10 sm:mb-12">
          {/* Brand */}
          <div className="col-span-2 lg:col-span-2">
            <div className="mb-4">
              <Link href="/" aria-label="Hidden Road Tours — Home">
                <Image
                  src="/assets/images/ChatGPT_Image_Sep_25__2026__01_02_14_AM-1790278366080.png"
                  alt="Hidden Road Tours"
                  width={180}
                  height={64}
                  className="object-contain"
                  style={{ maxHeight: '64px', width: 'auto' }}
                />
              </Link>
            </div>
            <p className="text-foreground/50 text-sm leading-relaxed max-w-xs mb-3">
              Take the road less travelled.
            </p>
            <p className="text-foreground/35 text-xs leading-relaxed max-w-xs mb-5">
              Alappuzha (Alleppey), Kerala, India
            </p>
            <p className="text-lime text-xs font-semibold uppercase tracking-widest mb-4">
              Up to 10 guests per experience. Up to 20 guests per day.
            </p>
            <div className="flex gap-4">
              <a href="#" className="w-9 h-9 rounded-full border border-border flex items-center justify-center text-foreground/40 hover:text-lime hover:border-lime/40 transition-all" aria-label="Instagram">
                <Icon name="InstagramIcon" size={17} />
              </a>
              <a href="https://wa.me/919774412301" className="w-9 h-9 rounded-full border border-border flex items-center justify-center text-foreground/40 hover:text-lime hover:border-lime/40 transition-all" aria-label="Contact Hidden Road Tours on WhatsApp">
                <FaWhatsapp size={17} aria-hidden="true" />
              </a>
              <a href="mailto:hello@hiddenroadtours.com" className="w-9 h-9 rounded-full border border-border flex items-center justify-center text-foreground/40 hover:text-lime hover:border-lime/40 transition-all" aria-label="Email">
                <Icon name="MailIcon" size={17} />
              </a>
            </div>
          </div>

          {/* Experiences */}
          <div className="col-span-1">
            <h4 className="text-xs font-semibold uppercase tracking-widest text-lime mb-4 sm:mb-5">Experiences</h4>
            <ul className="space-y-2.5 sm:space-y-3">
              {footerLinks?.experiences?.map((l) => (
                <li key={l?.label}>
                  <Link href={l?.href} className="text-sm text-foreground/50 hover:text-foreground transition-colors">
                    {l?.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Explore */}
          <div className="col-span-1">
            <h4 className="text-xs font-semibold uppercase tracking-widest text-lime mb-4 sm:mb-5">Explore</h4>
            <ul className="space-y-2.5 sm:space-y-3">
              {footerLinks?.explore?.map((l) => (
                <li key={l?.label}>
                  <Link href={l?.href} className="text-sm text-foreground/50 hover:text-foreground transition-colors">
                    {l?.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Info */}
          <div className="col-span-2 sm:col-span-1 lg:col-span-1">
            <h4 className="text-xs font-semibold uppercase tracking-widest text-lime mb-4 sm:mb-5">Info</h4>
            <ul className="grid grid-cols-2 sm:grid-cols-1 gap-x-4 gap-y-2.5 sm:gap-y-3">
              {footerLinks?.info?.map((l) => (
                <li key={l?.label}>
                  <Link href={l?.href} className="text-sm text-foreground/50 hover:text-foreground transition-colors">
                    {l?.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom Row */}
        <div className="border-t border-border pt-6 sm:pt-8 flex flex-col sm:flex-row items-center justify-between gap-3 sm:gap-4">
          <p className="text-xs text-foreground/30">
            © 2026 Hidden Road Tours. Alappuzha, Kerala, India.
          </p>
          <div className="flex items-center gap-2 text-xs text-foreground/30">
            <Icon name="MapPinIcon" size={11} className="text-lime/60" />
            Alappuzha, Kerala, India
          </div>
        </div>
      </div>
    </footer>
  );
}