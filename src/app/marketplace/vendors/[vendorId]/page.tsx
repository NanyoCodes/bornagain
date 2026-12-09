import VendorPageClient from "@/components/marketplace/vendor-page-client";
import AppShell from "@/components/layout/app-shell";

type Params = Promise<{ vendorId: string }>;

/**
 * @fileOverview Root-level page for individual vendor storefronts.
 */
export default async function VendorStorefrontPage({ params }: { params: Params }) {
    const { vendorId } = await params;
    
    return (
        <AppShell>
            <VendorPageClient vendorId={vendorId} />
        </AppShell>
    );
}
