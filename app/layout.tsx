import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { OfflineReady } from './offline-ready';
import './globals.css';

const base = process.env.NEXT_PUBLIC_BASE_PATH;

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
  themeColor: '#1d2433',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="vi">
      <body>
        {children}
        <OfflineReady />
      </body>
    </html>
  );
}
