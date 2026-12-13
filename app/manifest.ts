import type { MetadataRoute } from 'next';

export const dynamic = 'force-static';

const base = process.env.NEXT_PUBLIC_BASE_PATH;

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'OV Board Game',
    short_name: 'Board Game',
    start_url: `${base}/`,
    display: 'standalone',
    background_color: '#2a1d16',
    theme_color: '#2a1d16',
    icons: [
      { src: `${base}/icon-192.png`, sizes: '192x192', type: 'image/png' },
      { src: `${base}/icon-512.png`, sizes: '512x512', type: 'image/png' },
    ],
  };
}
