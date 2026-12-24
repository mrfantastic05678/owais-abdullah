"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { categorySlug } from "@/lib/directory/category-slug";
import { StoreLogo } from "@/components/stores/StoreLogo";
import {
  BadgeCheck,
  ExternalLink,
  MapPin,
  Tag,
  Instagram,
  Facebook,
  Youtube,
  Linkedin,
  Twitter,
  Video,
  ArrowRight,
  Settings,
  Check,
  Share2,
} from "lucide-react";
import { JsonLd } from "@/components/JsonLd";
import type { PublicStore } from "@/lib/directory/public-store";
import { StoreCard } from "./StoreCard";

/** Store brand colours are arbitrary, so pick whichever text colour (near-black or white) contrasts more. */
function readableTextOn(hex: string): string {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
  if (!m) return "#ffffff";
  const n = parseInt(m[1], 16);
  const lin = (c: number) => {
    const v = c / 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  };
  const L = 0.2126 * lin((n >> 16) & 255) + 0.7152 * lin((n >> 8) & 255) + 0.0722 * lin(n & 255);
  const dark = 0.012; // luminance of #0B1513
  return (L + 0.05) / (dark + 0.05) >= 1.05 / (L + 0.05) ? "#0B1513" : "#ffffff";
}

interface StoreProfileProps {
  store: PublicStore;
  similarStores: PublicStore[];
}

export const StoreProfile: React.FC<StoreProfileProps> = ({ store, similarStores }) => {
  const [copied, setCopied] = useState(false);

  const {
    name,
    slug,
    website,
    category,
    city,
    platform,
    description,
    logoUrl,
    productCount,
    isClaimed,
    tier,
    themeColor,
    bannerPattern,
    coverUrl,
    coverMobileUrl,
    tagline,
    highlights,
    instagramUrl,
    facebookUrl,
    tiktokUrl,
    youtubeUrl,
    linkedinUrl,
    twitterUrl,
  } = store;

  const brandColor = themeColor || "#0D9488";
  const brandTextColor = readableTextOn(brandColor);
  const brandHighlights: string[] = Array.isArray(highlights) ? highlights : [];

  const handleCopyLink = () => {
    if (typeof window !== "undefined") {
      navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  // Schema.org Organization structured data
  const socialList = [instagramUrl, facebookUrl, tiktokUrl, youtubeUrl, linkedinUrl, twitterUrl].filter(Boolean);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": ["OnlineStore", "Organization"],
    name: name,
    url: website,
    description: description,
    currenciesAccepted: "PKR",
    paymentAccepted: "Cash on Delivery, Credit Card, Bank Transfer",
    areaServed: {
      "@type": "Country",
      name: "Pakistan",
    },
    address: {
      "@type": "PostalAddress",
      addressLocality: city,
      addressCountry: "PK",
    },
    ...(logoUrl ? { logo: logoUrl, image: logoUrl } : {}),
    ...(socialList.length > 0 ? { sameAs: socialList } : {}),
  };

  return (
    <div className="space-y-12">
      {/* Inject JSON-LD */}
      <JsonLd data={jsonLd} />

      {/* Responsive Cover Banner Header */}
      {(coverUrl || coverMobileUrl) && (
        <div className="relative w-full rounded-3xl overflow-hidden border border-border shadow-sm">
          {/* Desktop Banner View (sm screens and above, or fallback for all) */}
          <div className={`${coverMobileUrl ? "hidden sm:block" : "block"} relative w-full h-48 sm:h-60 md:h-72 lg:h-80`}>
            <Image
              src={coverUrl || coverMobileUrl || ""}
              alt={`${name} desktop cover banner`}
              fill
              className="object-cover"
              priority
              unoptimized
              sizes="(max-width: 768px) 100vw, 1200px"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-background/90 via-background/20 to-transparent" />
          </div>

          {/* Dedicated Mobile Banner View (below sm screens, if mobile cover is specified) */}
          {coverMobileUrl && (
            <div className="block sm:hidden relative w-full h-44 sm:h-52">
              <Image
                src={coverMobileUrl}
                alt={`${name} mobile cover banner`}
                fill
                className="object-cover"
                priority
                unoptimized
                sizes="100vw"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-background/90 via-background/20 to-transparent" />
            </div>
          )}
        </div>
      )}

      {/* Main Header & Overview Card */}
      <div
        className="relative overflow-hidden rounded-3xl border p-6 md:p-8 shadow-sm transition-all"
        style={{
          borderColor: `${brandColor}35`,
          backgroundColor: "var(--card)",
        }}
      >
        {/* Dynamic Pattern Background */}
        {bannerPattern === "grid" && (
          <div
            className="absolute inset-0 opacity-[0.08] dark:opacity-[0.14] pointer-events-none"
            style={{
              backgroundImage: `linear-gradient(to right, ${brandColor} 1px, transparent 1px), linear-gradient(to bottom, ${brandColor} 1px, transparent 1px)`,
              backgroundSize: "32px 32px",
              maskImage: "radial-gradient(ellipse at 50% 25%, black 40%, transparent 85%)",
              WebkitMaskImage: "radial-gradient(ellipse at 50% 25%, black 40%, transparent 85%)",
            }}
          />
        )}
        {bannerPattern === "dots" && (
          <div
            className="absolute inset-0 opacity-[0.09] dark:opacity-[0.16] pointer-events-none"
            style={{
              backgroundImage: `radial-gradient(${brandColor} 1.5px, transparent 1.5px)`,
              backgroundSize: "24px 24px",
              maskImage: "radial-gradient(ellipse at 50% 25%, black 40%, transparent 85%)",
              WebkitMaskImage: "radial-gradient(ellipse at 50% 25%, black 40%, transparent 85%)",
            }}
          />
        )}
        {(bannerPattern === "gradient" || !bannerPattern) && (
          <>
            <div
              className="absolute -right-12 -top-12 w-80 h-80 rounded-full opacity-10 dark:opacity-20 blur-3xl pointer-events-none"
              style={{ backgroundColor: brandColor }}
            />
            <div
              className="absolute -left-12 -bottom-12 w-72 h-72 rounded-full opacity-10 dark:opacity-20 blur-3xl pointer-events-none"
              style={{ backgroundColor: brandColor }}
            />
          </>
        )}
        {bannerPattern === "minimal" && (
          <div
            className="absolute inset-0 opacity-[0.03] dark:opacity-[0.06] pointer-events-none"
            style={{ backgroundColor: brandColor }}
          />
        )}

        <div className="relative z-10">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 border-b border-border/80">
            <div className="flex items-start gap-4 md:gap-6">
              <div
                className="relative h-20 w-20 md:h-24 md:w-24 shrink-0 overflow-hidden rounded-2xl border bg-muted/60 flex items-center justify-center"
                style={{ borderColor: `${brandColor}40` }}
              >
                <StoreLogo src={logoUrl} name={name} sizes="96px" iconClassName="h-10 w-10" priority />
              </div>

              <div className="space-y-2">
                {/* Badges Row above Title */}
                <div className="flex items-center gap-2 flex-wrap">
                  {tier === "gold" && (
                    <span className="text-sm font-medium text-accent-text">Featured store</span>
                  )}
                  {!isClaimed && (
                    <span className="text-sm text-muted-foreground">Unclaimed listing</span>
                  )}
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                  <h1 className="text-3xl lg:text-4xl font-semibold tracking-tight text-foreground">
                    {name}
                  </h1>
                  {isClaimed && (
                    <span title="Verified Merchant" className="inline-flex shrink-0">
                      <BadgeCheck className="h-6 w-6 text-accent-text" aria-label="Verified" />
                    </span>
                  )}
                </div>

                {/* Brand Tagline */}
                {tagline && (
                  <p className="text-sm md:text-base font-medium text-foreground/90 italic pt-0.5">
                    &quot;{tagline}&quot;
                  </p>
                )}

                {/* Tags */}
                <div className="flex items-center gap-3 text-xs md:text-sm text-muted-foreground flex-wrap pt-0.5">
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5" style={{ color: brandColor }} />
                    {city}, Pakistan
                  </span>
                  <span>•</span>
                  <span className="inline-flex items-center gap-1">
                    <Tag className="h-3.5 w-3.5" style={{ color: brandColor }} />
                    {category}
                  </span>
                  <span>•</span>
                  <span className="inline-flex items-center gap-1 bg-muted/70 px-2 py-0.5 rounded border border-border font-medium text-muted-foreground">
                    {platform || "Shopify"}
                  </span>
                </div>

                {/* Value Propositions / Custom Highlights */}
                {brandHighlights.length > 0 && (
                  <div className="flex items-center gap-2 flex-wrap pt-2">
                    {brandHighlights.map((h, idx) => (
                      <span
                        key={idx}
                        className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-0.5 rounded-full border text-foreground"
                        style={{
                          backgroundColor: `${brandColor}12`,
                          borderColor: `${brandColor}35`,
                        }}
                      >
                        <Check className="h-3 w-3" />
                        {h}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex items-center gap-3 flex-wrap">
              {/* Copy / Share Link Button */}
              <button
                type="button"
                onClick={handleCopyLink}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-border bg-card px-4 py-2.5 text-sm font-semibold text-foreground shadow-sm transition-all hover:bg-muted active:scale-[0.98]"
                title="Copy shareable store profile link"
              >
                {copied ? (
                  <>
                    <Check className="h-4 w-4 text-emerald-500" />
                    <span className="text-emerald-500 font-semibold">Link Copied!</span>
                  </>
                ) : (
                  <>
                    <Share2 className="h-4 w-4 text-muted-foreground" />
                    <span>Share Store</span>
                  </>
                )}
              </button>

              {isClaimed && (
                <Link
                  href={`/stores/${slug}/edit`}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-border bg-card px-4 py-2.5 text-sm font-semibold text-foreground shadow-sm transition-all hover:border-border/80 hover:bg-muted"
                >
                  <Settings className="h-4 w-4" style={{ color: brandColor }} />
                  Edit Profile
                </Link>
              )}

              <a
                href={website}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold shadow-md transition-all hover:opacity-95 hover:scale-[1.02] active:scale-[0.98]"
                style={{ backgroundColor: brandColor, color: brandTextColor }}
              >
                Visit Store
                <ExternalLink className="h-4 w-4" />
              </a>
            </div>
          </div>

          {/* Description & Quick Info Grid */}
          <div className="mt-6 grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-4">
              <h2 className="text-lg font-semibold text-foreground">About The Brand</h2>
              <p className="text-muted-foreground leading-relaxed whitespace-pre-line text-sm md:text-base">
                {description}
              </p>
            </div>

            {/* Quick Info Box */}
            <div
              className="rounded-2xl border bg-muted/30 p-5 space-y-3.5 text-sm"
              style={{ borderColor: `${brandColor}25` }}
            >
              <h3 className="text-base font-semibold text-foreground">
                Store Details
              </h3>

              <div className="flex items-center justify-between border-b border-border/60 pb-2">
                <span className="text-muted-foreground">Category</span>
                <Link
                  href={`/stores/category/${categorySlug(category)}`}
                  className="font-medium text-accent-text hover:underline transition-colors"
                >
                  {category}
                </Link>
              </div>

              <div className="flex items-center justify-between border-b border-border/60 pb-2">
                <span className="text-muted-foreground">Location</span>
                <Link
                  href={`/stores/city/${city.toLowerCase()}`}
                  className="font-medium text-accent-text hover:underline transition-colors"
                >
                  {city}
                </Link>
              </div>

              {productCount && (
                <div className="flex items-center justify-between border-b border-border/60 pb-2">
                  <span className="text-muted-foreground">Catalog Size</span>
                  <span className="font-medium text-foreground">{productCount}+ products</span>
                </div>
              )}

              <div className="flex items-center justify-between border-b border-border/60 pb-2">
                <span className="text-muted-foreground">E-commerce Platform</span>
                <span className="font-medium text-foreground">{platform || "Shopify"}</span>
              </div>

              {/* Social Links (Instagram, Facebook, TikTok, YouTube, LinkedIn, Twitter/X) */}
              {socialList.length > 0 && (
                <div className="pt-2 flex items-center justify-between">
                  <span className="text-muted-foreground">Socials</span>
                  <div className="flex items-center gap-1.5 flex-wrap">
                    {instagramUrl && (
                      <a
                        href={instagramUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-1.5 rounded-md hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
                        title="Instagram"
                      >
                        <Instagram className="h-4 w-4" />
                      </a>
                    )}
                    {facebookUrl && (
                      <a
                        href={facebookUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-1.5 rounded-md hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
                        title="Facebook"
                      >
                        <Facebook className="h-4 w-4" />
                      </a>
                    )}
                    {tiktokUrl && (
                      <a
                        href={tiktokUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-1.5 rounded-md hover:bg-muted text-foreground transition-colors"
                        title="TikTok"
                      >
                        <Video className="h-4 w-4" />
                      </a>
                    )}
                    {youtubeUrl && (
                      <a
                        href={youtubeUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-1.5 rounded-md hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
                        title="YouTube"
                      >
                        <Youtube className="h-4 w-4" />
                      </a>
                    )}
                    {linkedinUrl && (
                      <a
                        href={linkedinUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-1.5 rounded-md hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
                        title="LinkedIn"
                      >
                        <Linkedin className="h-4 w-4" />
                      </a>
                    )}
                    {twitterUrl && (
                      <a
                        href={twitterUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-1.5 rounded-md hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
                        title="Twitter / X"
                      >
                        <Twitter className="h-4 w-4" />
                      </a>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Claim Listing Box (Unclaimed) OR ShopMate CTA (Claimed) */}
      {!isClaimed ? (
        <div className="rounded-2xl border border-border bg-card p-6 md:p-8 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="max-w-2xl">
            <h2 className="text-xl md:text-2xl font-semibold tracking-tight text-foreground">
              Own Or Manage {name}? Claim This Listing Free
            </h2>
            <p className="mt-2 text-[15px] text-muted-foreground leading-relaxed">
              Add your colours, cover banner and tagline, get the Verified Merchant badge, and keep the link to your site.
              Unclaimed listings may be rotated out after 45 days.
            </p>
          </div>
          <Link
            href={`/stores/claim?store=${slug}`}
            className="group shrink-0 inline-flex items-center justify-center gap-2 rounded-xl bg-accent px-6 py-3 text-sm font-semibold text-accent-foreground transition-colors hover:bg-accent-hover"
          >
            Claim This Store
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>
      ) : (
        <div className="rounded-2xl border border-border bg-card p-6 md:p-8 space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <h2 className="text-xl md:text-2xl font-semibold tracking-tight text-foreground">
                  Store Owner? Automate Your E-Commerce Workflows
              </h2>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Tired of manual product imports, variant syncing, and CSV spreadsheets? ShopMate automates Shopify inventory, image generation, and catalog enrichment in seconds.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <Link
                href={`/stores/${slug}/edit`}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-border bg-card px-4 py-2.5 text-sm font-semibold text-foreground shadow-sm transition-all hover:border-border/80 hover:bg-muted"
              >
                <Settings className="h-4 w-4" style={{ color: brandColor }} />
                Customize Branding & Theme
              </Link>
              <Link
                href="/projects/shopmate-fte"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-accent px-5 py-2.5 text-sm font-semibold text-accent-foreground transition-colors hover:bg-accent-hover"
              >
                Explore ShopMate
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Similar Stores in Category */}
      {similarStores.length > 0 && (
        <div className="space-y-6 pt-4 border-t border-border/60">
          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <h2 className="text-xl md:text-2xl font-bold text-foreground">
                More {category} Stores In Pakistan
              </h2>
              <p className="text-xs md:text-sm text-muted-foreground">
                Explore other verified direct-to-consumer brands.
              </p>
            </div>

            <Link
              href={`/stores/category/${categorySlug(category)}`}
              className="text-xs md:text-sm font-semibold text-primary hover:underline inline-flex items-center gap-1"
            >
              Browse All {category}
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {similarStores.map((item) => (
              <StoreCard key={item.id} store={item} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
