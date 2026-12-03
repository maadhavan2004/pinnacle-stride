import type { Metadata, Viewport } from 'next';
import { Inter, JetBrains_Mono } from 'next/font/google';
import { ExperienceShell } from '@/features/experience/ExperienceShell';
import { ThemeProvider } from '@/features/theme/ThemeProvider';
import './globals.css';

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
};

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-jetbrains-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || 'https://pinnaclestride.com'),
  title: {
    default: 'PinnacleStride — Product-Building Startup & Digital Solutions',
    template: '%s | PinnacleStride',
  },
  description:
    'A product-building technology startup that also delivers custom digital solutions to businesses. Fast, elegant, accessible web applications and AI systems.',
  keywords: [
    'PinnacleStride',
    'Custom Digital Solutions',
    'Full-Stack Web Development',
    'AI Solutions',
    'GenAI & Agentic AI',
    'Next.js',
    'NestJS',
    'TypeScript',
  ],
  authors: [{ name: 'PinnacleStride Team' }],
  openGraph: {
    title: 'PinnacleStride — Build Beyond. Stride Ahead.',
    description:
      'We turn bold ideas into powerful digital solutions. From accessible business websites to full-stack applications and agentic AI.',
    url: 'https://pinnaclestride.com',
    siteName: 'PinnacleStride',
    locale: 'en_US',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'PinnacleStride — Build Beyond. Stride Ahead.',
    description:
      'Product-building technology startup delivering custom digital solutions with honest scoping and transparent engineering.',
  },
  robots: {
    index: true,
    follow: true,
  },
};

const THEME_INIT_SCRIPT = `(function(){try{var k='ps-theme';var s=window.localStorage.getItem(k);var t=(s==='light'||s==='dark')?s:(window.matchMedia('(prefers-color-scheme: light)').matches?'light':'dark');var r=document.documentElement;r.classList.remove('light','dark');r.classList.add(t);r.dataset.theme=t;r.style.colorScheme=t;var m=document.querySelector('meta[name="theme-color"]');if(!m){m=document.createElement('meta');m.name='theme-color';document.head.appendChild(m);}m.content=(t==='light')?'#FFFFFF':'#0B0C0E';}catch(e){document.documentElement.classList.add('dark');document.documentElement.dataset.theme='dark';}})();`;

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`scroll-smooth ${inter.variable} ${jetbrainsMono.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="min-h-screen flex flex-col antialiased selection:bg-primary/25 selection:text-text bg-bg text-text font-sans relative">
        <ThemeProvider>
          <ExperienceShell>{children}</ExperienceShell>
        </ThemeProvider>
      </body>
    </html>
  );
}
