import { NextResponse } from 'next/server';

/**
 * @fileOverview Serves the robots.txt file to search engine crawlers.
 * Optimized for BornAgain Global to allow discovery of mission-critical hubs.
 */
export async function GET() {
  const robots = `User-agent: *
Allow: /
Allow: /about
Allow: /contact
Allow: /resources
Allow: /guide
Allow: /testimonies
Allow: /campaigns
Allow: /growth
Allow: /fellowships
Allow: /victory-hub
Allow: /territories
Allow: /games
Allow: /marketplace
Allow: /marketplace/gifts

# Prevent indexing of private session and management routes
Disallow: /dashboard/
Disallow: /chats/
Disallow: /notifications/
Disallow: /profile/
Disallow: /settings/
Disallow: /souls-won/
Disallow: /matchmaking/
Disallow: /api/

Sitemap: https://bornagainglobal.com/sitemap.xml
`;

  return new NextResponse(robots, {
    headers: {
      'Content-Type': 'text/plain',
      'Cache-Control': 'public, s-maxage=86400, stale-while-revalidate=43200',
    },
  });
}
