
import { NextResponse } from 'next/server';

/**
 * @fileOverview Dynamically generates the Web App Manifest for BornAgain Global.
 */

export async function GET() {
  const bornAgainLogoUrl = 'https://i.postimg.cc/QtNvtVgW/53615b5b-45e3-40cd-8ddf-0afceb74d114-removalai-preview.png';

  const manifest = {
    name: 'BornAgain Global',
    short_name: 'BornAgain',
    description: 'The global platform for the new creation in Christ. Share testimonies and organize the harvest.',
    start_url: '/',
    display: 'standalone',
    background_color: '#09090b',
    theme_color: '#f97416',
    icons: [
      {
        src: bornAgainLogoUrl,
        sizes: '192x192',
        type: 'image/png',
        purpose: 'any'
      },
      {
        src: bornAgainLogoUrl,
        sizes: '192x192',
        type: 'image/png',
        purpose: 'maskable'
      },
      {
        src: bornAgainLogoUrl,
        sizes: '512x512',
        type: 'image/png',
        purpose: 'any'
      },
      {
        src: bornAgainLogoUrl,
        sizes: '512x512',
        type: 'image/png',
        purpose: 'maskable'
      },
    ],
  };

  return new NextResponse(JSON.stringify(manifest), {
    headers: {
      'Content-Type': 'application/manifest+json',
      'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=59',
    },
  });
}
