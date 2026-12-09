import VendorPageClient from "@/components/marketplace/vendor-page-client";
import AppShell from "@/components/layout/app-shell";
<<<<<<< HEAD
import { useParams } from "next/navigation";
=======

type Params = Promise<{ vendorId: string }>;
>>>>>>> origin/main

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