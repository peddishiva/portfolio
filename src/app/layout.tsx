import React from 'react';
import type { Metadata, Viewport } from 'next';
import Script from 'next/script';
import '../index.css';
import { ThemeProvider } from '@/context/ThemeContext';

const ADMIN_THEME_INIT_SCRIPT = `(function(){try{localStorage.removeItem('portfolio-theme');localStorage.removeItem('theme-mode');var p=window.location.pathname;var isAdmin=p==='/admin'||p.indexOf('/admin/')===0;if(isAdmin&&localStorage.getItem('admin-theme')==='dark'){var root=document.documentElement;root.classList.add('dark');root.classList.remove('light');root.setAttribute('data-theme','dark');root.style.colorScheme='dark';}}catch(e){}})();`;

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
};

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'https://shivapeddi.vercel.app'),
  title: 'Shiva Peddi - Portfolio',
  description:
    'Personal portfolio of Shiva Peddi — Computer Science undergraduate specializing in applied AI/ML, NLP, and full-stack engineering.',
  openGraph: {
    title: 'Shiva Peddi - Portfolio',
    description:
      'Personal portfolio of Shiva Peddi — Computer Science undergraduate specializing in applied AI/ML, NLP, and full-stack engineering.',
    url: '/',
    siteName: 'Shiva Peddi Portfolio',
    locale: 'en_US',
    type: 'website',
  },
  twitter: {
    card: 'summary',
    title: 'Shiva Peddi - Portfolio',
    description:
      'Personal portfolio of Shiva Peddi — Computer Science undergraduate specializing in applied AI/ML, NLP, and full-stack engineering.',
  },
  icons: {
    icon: "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'><rect width='32' height='32' fill='%23111111'/><text x='16' y='21' font-size='13' font-family='monospace' font-weight='bold' fill='%23F5F5F2' text-anchor='middle'>SP</text></svg>",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className="light"
      data-theme="light"
      data-scroll-behavior="smooth"
      style={{ colorScheme: 'light' }}
      suppressHydrationWarning
    >
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=DM+Mono:ital,wght@0,300;0,400;0,500;1,400&family=Inter:wght@400;500;600;700;800&family=Manrope:wght@300;400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body
        suppressHydrationWarning
        className="antialiased selection:bg-[#111111] selection:text-[#F5F5F2] dark:selection:bg-[#F5F5F2] dark:selection:text-[#111111]"
      >
        <Script id="admin-theme-init" strategy="beforeInteractive">
          {ADMIN_THEME_INIT_SCRIPT}
        </Script>
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
