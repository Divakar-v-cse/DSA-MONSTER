import type { Metadata, Viewport } from 'next';
import './globals.css';
import { AuthProvider } from '@/components/AuthProvider';
import { ToastProvider } from '@/components/Toast';

export const metadata: Metadata = {
  title: {
    default: 'DSA MONSTER — Code. Practice. Conquer.',
    template: '%s · DSA MONSTER',
  },
  description:
    'Master programming and Data Structures & Algorithms from absolute beginner to interview-ready. 14 RPG worlds, 42 lessons in English & Kannada, a real coding arena, boss battles and an AI mentor.',
  applicationName: 'DSA MONSTER',
  openGraph: {
    title: 'DSA MONSTER — Code. Practice. Conquer.',
    description: '14 worlds. 42 lessons. Real code execution. Learn DSA in English & Kannada.',
    type: 'website',
    images: [{ url: '/brand/og-image.png', width: 1200, height: 630, alt: 'DSA MONSTER official logo — Code. Practice. Conquer.' }],
  },
};

export const viewport: Viewport = {
  themeColor: '#07090D',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <head>
        <link rel="stylesheet" href="/fonts/fonts.css" />
        <link rel="preload" as="image" href="/brand/dsa-monster-logo-256.webp" />
      </head>
      <body>
        <AuthProvider>
          <ToastProvider>{children}</ToastProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
