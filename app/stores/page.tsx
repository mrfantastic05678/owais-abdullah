import React from "react";
import Link from "next/link";
import { getCategories, getCities, getFeaturedStores } from "@/lib/directory/queries";
import { CategoryCard } from "@/components/stores/CategoryCard";
import { CityCard } from "@/components/stores/CityCard";
import { StoreCard } from "@/components/stores/StoreCard";
import { DirectoryHeading } from "@/components/stores/DirectoryHeading";
import { ArrowRight } from "lucide-react";

import { Metadata } from "next";
import { DEFAULT_OG_IMAGE } from "@/lib/seo";

export const revalidate = 86400; // 24 hours ISR (on-demand revalidated on mutations)

export const metadata: Metadata = {
  title: { absolute: "Pakistani E-commerce Store Directory | Discover Online Shops" },
  description:
    "Curated directory of Pakistan's best online stores. Find fashion, beauty, and home brands from Karachi, Lahore, and across Pakistan.",
  openGraph: {
    title: "Pakistani E-commerce Store Directory | Discover Online Shops",
    description:
      "Curated directory of Pakistan's best online stores. Find fashion, beauty, and home brands from Karachi, Lahore, and across Pakistan.",
    url: "https://owaisabdullah.dev/stores",
    siteName: "Owais Abdullah Portfolio",
    type: "website",
    images: [DEFAULT_OG_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    title: "Pakistani E-commerce Store Directory | Discover Online Shops",
    description:
      "Curated directory of Pakistan's best online stores. Find fashion, beauty, and home brands from Karachi, Lahore, and across Pakistan.",
  },
  alternates: {
    canonical: "https://owaisabdullah.dev/stores",
  },
};

export default async function StoresHomePage() {
  const [categories, cities, featuredStores] = await Promise.all([
    getCategories(),
    getCities(),
    getFeaturedStores(6),
  ]);

  return (
    <div className="space-y-16 sm:space-y-20">
      {/* Hero Section */}
      <section className="grid lg:grid-cols-12 gap-8 lg:gap-12 items-end">
        <div className="lg:col-span-8">
          <p className="text-sm font-medium text-accent-text">Pakistan Store Directory</p>
          <h1 className="mt-3 text-4xl sm:text-5xl lg:text-[3.5rem] font-semibold leading-[1.05] tracking-tight text-foreground">
            Discover Pakistan&apos;s Best
            <br />
            <span className="text-muted-foreground">E-Commerce Stores.</span>
          </h1>
        </div>
        <div className="lg:col-span-4">
          <p className="text-base sm:text-lg text-muted-foreground leading-relaxed">
            Fashion, beauty, and home brands that sell online from Karachi, Lahore, Islamabad, and beyond.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href="/stores/category/fashion"
              className="group inline-flex items-center gap-2 rounded-xl bg-accent px-6 py-3 text-sm font-semibold text-accent-foreground transition-colors hover:bg-accent-hover"
            >
              Explore Fashion
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
            <Link
              href="/stores/submit"
              className="inline-flex items-center rounded-xl border border-border bg-card px-6 py-3 text-sm font-semibold text-foreground transition-colors hover:bg-muted"
            >
              Submit Your Store
            </Link>
          </div>
        </div>
      </section>

      {/* Categories Grid */}
      <section id="categories" className="space-y-6 scroll-mt-28">
        <DirectoryHeading title="Browse By Category" />

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {categories.map((cat) => (
            <CategoryCard key={cat.id} category={cat} />
          ))}
        </div>
      </section>

      {/* Featured Stores (Gold Tier) */}
      <section className="space-y-6">
        <DirectoryHeading title="Featured Stores" description="Shopify stores with an active catalogue." />

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {featuredStores.map((store) => (
            <StoreCard key={store.id} store={store} />
          ))}
        </div>
      </section>

      {/* Cities Grid */}
      <section id="cities" className="space-y-6 scroll-mt-28">
        <DirectoryHeading title="Browse By City" />

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-10 border-b border-border">
          {cities.map((city) => (
            <CityCard key={city.id} city={city} />
          ))}
        </div>
      </section>

      {/* For store owners */}
      <section className="rounded-2xl border border-border bg-card p-8 sm:p-10 flex flex-col md:flex-row md:items-end justify-between gap-8">
        <div className="max-w-xl">
          <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-foreground">
            Own Or Manage A Store In Pakistan?
          </h2>
          <p className="mt-3 text-[15px] text-muted-foreground leading-relaxed">
            List it for free, show your catalogue, and get a link back to your site.
          </p>
        </div>
        <div className="flex flex-wrap gap-3 shrink-0">
          <Link
            href="/stores/claim"
            className="inline-flex items-center rounded-xl border border-border bg-card px-5 py-2.5 text-sm font-semibold text-foreground transition-colors hover:bg-muted"
          >
            Claim Existing Listing
          </Link>
          <Link
            href="/stores/submit"
            className="inline-flex items-center rounded-xl bg-accent px-5 py-2.5 text-sm font-semibold text-accent-foreground transition-colors hover:bg-accent-hover"
          >
            Submit New Store
          </Link>
        </div>
      </section>
    </div>
  );
}
