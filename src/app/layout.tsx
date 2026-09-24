import React from 'react';
import type { Metadata, Viewport } from 'next';
import { Plus_Jakarta_Sans } from 'next/font/google';
import '../styles/tailwind.css';

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700', '800'],
  variable: '--font-plus-jakarta-sans',
  display: 'swap',
});

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'),
  title: 'Hidden Road Tours — Alleppey, Like a Local',
  description: 'Authentic small-group experiences in Alleppey, Kerala. Local hosts, real village life, authentic food. Only 10 guests per day. Morning & Evening experiences.',
  keywords: 'Hidden Road Tours, Alleppey tours, Alleppey local experiences, Alleppey food tour, Alleppey village tour, Kuttanad experience, Kerala local experiences, authentic Alleppey',
  openGraph: {
    title: 'Hidden Road Tours — Alleppey, Like a Local',
    description: 'Intimate small-group experiences led by local hosts. Only 10 guests per day.',
    type: 'website',
    images: [{ url: '/assets/images/ChatGPT_Image_Sep_25__2026__01_02_14_AM-1790278366080.png', width: 1200, height: 630, alt: 'Hidden Road Tours' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Hidden Road Tours — Alleppey, Like a Local',
    description: 'Intimate small-group experiences led by local hosts. Only 10 guests per day.',
    images: ['/assets/images/ChatGPT_Image_Sep_25__2026__01_02_14_AM-1790278366080.png'],
  },
  icons: {
    icon: [{ url: '/favicon.ico', type: 'image/x-icon' }],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={plusJakartaSans.variable}>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,300;0,9..144,400;0,9..144,500;0,9..144,600;0,9..144,700;1,9..144,300;1,9..144,400;1,9..144,500&display=swap"
          rel="stylesheet"
        />

        <script type="module" async src="https://static.rocket.new/rocket-web.js?_cfg=https%3A%2F%2Falleppeylo7283back.builtwithrocket.new&_be=https%3A%2F%2Fappanalytics.rocket.new&_v=0.1.20" />
        <script type="module" defer src="https://static.rocket.new/rocket-shot.js?v=0.0.3" /></head>
      <body className={plusJakartaSans.className}>
        {children}
      </body>
    </html>
  );
}