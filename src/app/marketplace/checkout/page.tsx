'use client';

import CheckoutPageContent from "@/components/marketplace/checkout/page";
import AppShell from "@/components/layout/app-shell";

/**
 * @fileOverview Root-level page for the provision checkout hub.
 */
export default function CheckoutPage() {
    return (
        <AppShell>
            <CheckoutPageContent />
        </AppShell>
    );
}
