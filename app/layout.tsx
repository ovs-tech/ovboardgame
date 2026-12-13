import type { Metadata, Viewport } from 'next';
import { Baloo_2, Be_Vietnam_Pro } from 'next/font/google';
import type { ReactNode } from 'react';
import { OfflineReady } from './offline-ready';
import './globals.css';

const base = process.env.NEXT_PUBLIC_BASE_PATH;

// next/font tải lúc build và phục vụ từ chính web, nên chơi offline vẫn có chữ.
const display = Baloo_2({ subsets: ['latin', 'vietnamese'], variable: '--font-display' });
const body = Be_Vietnam_Pro({ subsets: ['latin', 'vietnamese'], weight: ['400', '600', '700'], variable: '--font-body' });

export const metadata: Metadata = {
  title: 'OV Board Game',
  description: 'Cả tủ board game trong một chiếc máy',
  appleWebApp: { capable: true, title: 'OV Board Game' },
  icons: { icon: `${base}/icon-192.png`, apple: `${base}/icon-192.png` },
};
export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  viewportFit: 'cover',
  themeColor: '#2a1d16',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="vi" className={`${display.variable} ${body.variable}`}>
      <body>
        {children}
        <OfflineReady />
      </body>
    </html>
  );
}
