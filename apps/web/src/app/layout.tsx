import type { Metadata, Viewport } from 'next';
import './globals.css';
import { AuthProvider } from '@/components/AuthProvider';
import { ToastProvider } from '@/components/Toast';

export const metadata: Metadata = {
  title: {
    default: 'DSA MONSTER — Become the Monster of Problem Solving',
    template: '%s · DSA MONSTER',
  },
  description:
    'Master programming and Data Structures & Algorithms from absolute beginner to interview-ready. 14 RPG worlds, 42 lessons in English & Kannada, a real coding arena, boss battles and an AI mentor.',
  applicationName: 'DSA MONSTER',
  icons: { icon: '/favicon.svg' },
  openGraph: {
    title: 'DSA MONSTER — Become the Monster of Problem Solving',
    description: '14 worlds. 42 lessons. Real code execution. Learn DSA in English & Kannada.',
    type: 'website',
    images: ['/brand/byte-hero.webp'],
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
        <link rel="preload" as="image" href="/brand/byte-hero.webp" />
      </head>
      <body>
        <AuthProvider>
          <ToastProvider>{children}</ToastProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
