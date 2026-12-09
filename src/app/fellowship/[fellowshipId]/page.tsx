<<<<<<< HEAD
'use client';

import FellowshipPageClient from "@/components/fellowship/fellowship-page-client";
import AppShell from "@/components/layout/app-shell";
import { useParams } from "next/navigation";
=======
import FellowshipPageClient from "@/components/fellowship/fellowship-page-client";
import AppShell from "@/components/layout/app-shell";

type Params = Promise<{ fellowshipId: string }>;
>>>>>>> origin/main

/**
 * @fileOverview Flattened route for fellowship details.
 */
export default function FellowshipDetailsPage() {
    const params = useParams();
    const fellowshipId = params?.fellowshipId as string;
    
    return (
        <AppShell>
            <FellowshipPageClient fellowshipId={fellowshipId} />
        </AppShell>
    );
}