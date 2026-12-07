import { NextResponse } from 'next/server';

/**
 * @fileOverview Serves the Digital Asset Links file for Android App Linking.
 * This ensures the native app and website are recognized as a single identity.
 * 
 * Note: The sha256_cert_fingerprints is a placeholder. You should replace it 
 * with your actual production certificate fingerprint from the Play Console.
 */
export async function GET() {
  const assetLinks = [
    {
      relation: ["delegate_permission/common.handle_all_urls"],
      target: {
        namespace: "android_app",
        package_name: "com.bornagainglobal.app",
        sha256_cert_fingerprints: [
          "00:00:00:00:00:00:00:00:00:00:00:00:00:00:00:00:00:00:00:00:00:00:00:00:00:00:00:00:00:00:00:00"
        ]
      }
    }
  ];

  // We use new NextResponse instead of NextResponse.json to ensure 
  // no unexpected charset headers are added, as some mobile crawlers are strict.
  return new NextResponse(JSON.stringify(assetLinks), {
    status: 200,
    headers: {
      'Content-Type': 'application/json',
      'Cache-Control': 'public, s-maxage=86400, stale-while-revalidate=43200',
    },
  });
}
