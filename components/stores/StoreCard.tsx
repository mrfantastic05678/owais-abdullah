"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, BadgeCheck, ExternalLink } from "lucide-react";
import { StoreLogo } from "@/components/stores/StoreLogo";
import type { PublicStore } from "@/lib/directory/public-store";

interface StoreCardProps {
  store: PublicStore;
}

export const StoreCard: React.FC<StoreCardProps> = ({ store }) => {
  const {
    name,
    slug,
    website,
    category,
    city,
    platform,
    description,
    logoUrl,
    isClaimed,
    tier,
  } = store;

  return (
    <div className="group relative flex flex-col justify-between rounded-2xl border border-border bg-card text-card-foreground p-5 sm:p-6 transition-colors duration-300 hover:border-accent/40">
      {/* Clickable full card overlay link to listing details */}
      <Link
        href={`/stores/${slug}`}
        className="absolute inset-0 z-10 rounded-2xl"
        aria-label={`View ${name} profile`}
      />

      <div>
        {/* Top Header Row */}
        <div className="flex items-start justify-between gap-3 mb-3.5">
          <div className="flex items-center gap-3 min-w-0">
            <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-xl border border-border bg-muted/50 flex items-center justify-center">
              <StoreLogo src={logoUrl} name={name} sizes="48px" className="transition-transform duration-300 group-hover:scale-105" />
            </div>

            <div className="space-y-1 min-w-0">
              <div className="flex items-center gap-1.5 min-w-0">
                <h3 className="font-bold text-foreground text-base group-hover:text-accent-text transition-colors truncate">
                  {name}
                </h3>
                {isClaimed && (
                  <span title="Verified Merchant" className="inline-flex shrink-0">
                    <BadgeCheck className="h-4 w-4 text-accent-text" aria-label="Verified" />
                  </span>
                )}
              </div>

              <p className="text-[13px] text-muted-foreground">
                {city} · {category}
              </p>
            </div>
          </div>

          {/* Featured Badge Top Right */}
          {tier === "gold" && (
            <span className="shrink-0 text-xs font-medium text-accent-text">Featured</span>
          )}
        </div>

        {/* Description */}
        <p className="text-sm text-muted-foreground line-clamp-3 leading-relaxed mb-4">
          {description}
        </p>
      </div>

      {/* Footer Info & Actions */}
      <div className="pt-3.5 border-t border-border flex items-center justify-between gap-2 mt-auto relative z-20">
        <span className="text-[13px] text-muted-foreground">
          {platform || "Shopify"}
        </span>

        <div className="flex items-center gap-2">
          {/* External website link */}
          <a
            href={website}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => e.stopPropagation()}
            className="p-1.5 text-muted-foreground hover:text-foreground hover:bg-muted rounded-lg transition-colors border border-border"
            title={`Visit ${name} official website (${website})`}
            aria-label={`Visit ${name} website`}
          >
            <ExternalLink className="h-3.5 w-3.5" />
          </a>

          <span className="inline-flex items-center gap-1 text-xs font-semibold text-accent-text group-hover:underline">
            View Details
            <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
          </span>
        </div>
      </div>
    </div>
  );
};
