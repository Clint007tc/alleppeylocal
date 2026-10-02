import React from 'react';
import type { Metadata, Viewport } from 'next';
import { Plus_Jakarta_Sans } from 'next/font/google';
import '../styles/tailwind.css';
import { CartProvider } from '@/contexts/CartContext';

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700', '800'],
  variable: '--font-plus-jakarta-sans',
  display: 'swap'
});

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1
};

export const metadata: Metadata = {
  metadataBase: new URL('https://www.hiddenroadtours.com'),
  title: 'Hidden Road Tours — Alleppey, Like a Local',
  description: 'Authentic small-group experiences in Alleppey, Kerala. Local hosts, real village life, authentic food. Up to 10 guests per experience, up to 20 per day. Morning & Evening experiences.',
  keywords: 'Hidden Road Tours, Alleppey tours, Alleppey local experiences, Alleppey food tour, Alleppey village tour, Kuttanad experience, Kerala local experiences, authentic Alleppey',
  alternates: {
    canonical: 'https://www.hiddenroadtours.com/'
  },
  openGraph: {
    title: 'Hidden Road Tours — Alleppey, Like a Local',
    description: 'Intimate small-group experiences led by local hosts. Up to 10 guests per experience, up to 20 per day.',
    type: 'website',
    url: 'https://www.hiddenroadtours.com/',
    siteName: 'Hidden Road Tours',
    images: [{ url: '/assets/images/ChatGPT_Image_Sep_25__2026__01_02_14_AM-1790278366080.png', width: 1200, height: 630, alt: 'Hidden Road Tours' }]
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Hidden Road Tours — Alleppey, Like a Local',
    description: 'Intimate small-group experiences led by local hosts. Up to 10 guests per experience, up to 20 per day.',
    images: ['/assets/images/ChatGPT_Image_Sep_25__2026__01_02_14_AM-1790278366080.png']
  },
  icons: {
    icon: [{ url: '/favicon.ico', type: 'image/x-icon' }]
  }
};

const structuredData = {
  '@context': 'https://schema.org',
  '@type': 'TouristInformationCenter',
  name: 'Hidden Road Tours',
  description: 'Authentic small-group experiences in Alleppey, Kerala. Local hosts, real village life, authentic food.',
  url: 'https://www.hiddenroadtours.com',
  logo: "https://img.rocket.new/generatedImages/rocket_gen_img_443e5b4aa-1790298281112.png",
  address: {
    '@type': 'PostalAddress',
    addressLocality: 'Alappuzha',
    addressRegion: 'Kerala',
    addressCountry: 'IN'
  },
  contactPoint: {
    '@type': 'ContactPoint',
    telephone: '+91-97744-12301',
    contactType: 'customer service',
    availableLanguage: ['English', 'Malayalam']
  },
  sameAs: [
  'https://www.hiddenroadtours.com']

};

export default function RootLayout({
  children

}: Readonly<{children: React.ReactNode;}>) {
  return (
    <html lang="en" className={plusJakartaSans.variable}>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,300;0,9..144,400;0,9..144,500;0,9..144,600;0,9..144,700;1,9..144,300;1,9..144,400;1,9..144,500&display=swap"
          rel="stylesheet" />
        
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }} />

        <script type="module" async src="https://static.rocket.new/rocket-web.js?_cfg=https%3A%2F%2Falleppeylo7283back.builtwithrocket.new&_be=https%3A%2F%2Fappanalytics.rocket.new&_v=0.1.20" />
        <script type="module" defer src="https://static.rocket.new/rocket-shot.js?v=0.0.3" /></head>
      <body className={plusJakartaSans.className}>
        <CartProvider>
          {children}
        </CartProvider>
      </body>
    </html>);

}