import { NextResponse } from 'next/server';

/**
 * @fileOverview Serves the Digital Asset Links file for Android App Linking.
 * This ensures the native app and website are recognized as a single identity.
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

  return new NextResponse(JSON.stringify(assetLinks), {
    status: 200,
    headers: {
      'Content-Type': 'application/json',
    },
  });
}
