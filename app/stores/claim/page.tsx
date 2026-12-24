import React from "react";
import Link from "next/link";
import { getUnclaimedStores } from "@/lib/directory/queries";
import { ClaimForm } from "@/components/stores/ClaimForm";
import { ChevronRight, Home, CheckCircle2 } from "lucide-react";

export const metadata = {
  title: "Claim Your Store Listing",
  description:
    "Are you the founder or manager of a listed Pakistani e-commerce store? Claim your profile free to update information and add verified badges.",
  robots: { index: false, follow: true },
};

interface ClaimPageProps {
  searchParams: Promise<{ store?: string }>;
}

export default async function ClaimStorePage({ searchParams }: ClaimPageProps) {
  const { store: prefilledSlug } = await searchParams;
  const unclaimedStores = await getUnclaimedStores();

  return (
    <div className="space-y-10 max-w-3xl mx-auto">
      {/* Breadcrumbs */}
      <nav className="flex items-center gap-1.5 text-sm text-muted-foreground">
        <Link href="/" className="hover:text-foreground flex items-center gap-1">
          <Home className="h-3.5 w-3.5" />
          Home
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <Link href="/stores" className="hover:text-foreground">
          Stores
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="text-foreground font-medium">Claim Listing</span>
      </nav>

      {/* Header Banner */}
      <div className="text-center space-y-3">
        <p className="text-sm font-medium text-accent-text">For Store Owners</p>
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-semibold leading-[1.08] tracking-tight text-foreground">
          Claim Your Store Profile
        </h1>
        <p className="text-sm md:text-base text-muted-foreground max-w-lg mx-auto">
          Verify your ownership to manage your brand details, receive the Verified badge, and boost search visibility.
        </p>
      </div>

      {/* 3 Verification Methods Callout */}
      <div className="space-y-5">
        <h2 className="text-xl font-semibold tracking-tight text-foreground">
          Three Ways To Verify Ownership
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-sm">
          <div className="border-t border-border pt-4 space-y-1.5">
            <span className="text-[13px] font-medium text-accent-text">
              Fastest (Instant)
            </span>
            <h3 className="text-base font-semibold text-foreground">1. Domain Email</h3>
            <p className="text-muted-foreground leading-relaxed">
              Submitting with your brand email (e.g. <code className="text-foreground">owner@yourstore.pk</code>) grants fast-track verification.
            </p>
          </div>

          <div className="border-t border-border pt-4 space-y-1.5">
            <span className="text-[13px] font-medium text-accent-text">
              Direct Contact
            </span>
            <h3 className="text-base font-semibold text-foreground">2. Official WhatsApp</h3>
            <p className="text-muted-foreground leading-relaxed">
              We cross-check your <code className="text-foreground">+92</code> WhatsApp with the phone on your website or Instagram bio.
            </p>
          </div>

          <div className="border-t border-border pt-4 space-y-1.5">
            <span className="text-[13px] font-medium text-accent-text">
              Social Proof
            </span>
            <h3 className="text-base font-semibold text-foreground">3. Instagram DM</h3>
            <p className="text-muted-foreground leading-relaxed">
              Using a personal Gmail? Simply send a 1-word confirmation DM from your official store handle (<code className="text-foreground">@store</code>).
            </p>
          </div>
        </div>
      </div>

      {/* Claim Benefits Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 border-y border-border py-5 text-sm">
        <div className="flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4 text-primary shrink-0" />
          <span className="font-medium text-foreground">Custom Logo & Bio</span>
        </div>
        <div className="flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4 text-primary shrink-0" />
          <span className="font-medium text-foreground">Verified Badge</span>
        </div>
        <div className="flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4 text-primary shrink-0" />
          <span className="font-medium text-foreground">DoFollow Backlink</span>
        </div>
        <div className="flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4 text-primary shrink-0" />
          <span className="font-medium text-foreground">Owner Edit Portal</span>
        </div>
      </div>

      {/* Claim Form Component */}
      <div className="rounded-2xl border border-border bg-card text-card-foreground p-6 md:p-8">
        <ClaimForm
          unclaimedStores={unclaimedStores}
          prefilledSlug={prefilledSlug}
        />
      </div>
    </div>
  );
}
