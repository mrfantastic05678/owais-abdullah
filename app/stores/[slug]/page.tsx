import React from "react";
import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import { DEFAULT_OG_IMAGE, metaDescription, pageTitle } from "@/lib/seo";
import { notFound } from "next/navigation";
import { getStoreBySlug, getSimilarStores, getListedStoreSlugs } from "@/lib/directory/queries";
import { categorySlug } from "@/lib/directory/category-slug";
import { StoreProfile } from "@/components/stores/StoreProfile";
import { ChevronRight, Home } from "lucide-react";
import { Metadata } from "next";

export const revalidate = 86400; // 24 hours ISR

interface StorePageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const stores = await getListedStoreSlugs();
  return stores.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: StorePageProps): Promise<Metadata> {
  const { slug } = await params;
  const store = await getStoreBySlug(slug);

  if (!store) {
    return {
      title: "Store Not Found",
    };
  }

  const cleanDescription = metaDescription(store.description || `Explore ${store.name}, an online ${store.category.toLowerCase()} brand based in ${store.city}, Pakistan.`);

  return {
    title: pageTitle(`${store.name}: ${store.category} Store in ${store.city}`, store.name),
    description: cleanDescription,
    openGraph: {
      title: `${store.name} - Pakistani E-commerce Store Directory`,
      description: cleanDescription,
      url: `https://owaisabdullah.dev/stores/${slug}`,
      siteName: "Owais Abdullah Portfolio",
      type: "website",
      images: [store.coverUrl || DEFAULT_OG_IMAGE],
    },
    twitter: {
      card: "summary_large_image",
      title: `${store.name} | ${store.category} Store`,
      description: cleanDescription,
    },
    alternates: {
      canonical: `https://owaisabdullah.dev/stores/${slug}`,
    },
  };
}

export default async function StoreDetailPage({ params }: StorePageProps) {
  const { slug } = await params;
  const store = await getStoreBySlug(slug);

  if (!store) {
    notFound();
  }

  const storeCategorySlug = categorySlug(store.category);
  const similarStores = await getSimilarStores(store.category, store.id, 3);

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Home",
        item: "https://owaisabdullah.dev"
      },
      {
        "@type": "ListItem",
        position: 2,
        name: "Stores",
        item: "https://owaisabdullah.dev/stores"
      },
      {
        "@type": "ListItem",
        position: 3,
        name: store.category,
        item: `https://owaisabdullah.dev/stores/category/${storeCategorySlug}`
      },
      {
        "@type": "ListItem",
        position: 4,
        name: store.name,
        item: `https://owaisabdullah.dev/stores/${slug}`
      }
    ]
  };

  return (
    <div className="space-y-8">
      {/* Breadcrumb JSON-LD */}
      <JsonLd data={breadcrumbJsonLd} />
      {/* Breadcrumb Navigation */}
      <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-muted-foreground flex-wrap">
        <Link href="/" className="hover:text-foreground flex items-center gap-1">
          <Home className="h-3.5 w-3.5" />
          Home
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <Link href="/stores" className="hover:text-foreground">
          Stores
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <Link href={`/stores/category/${storeCategorySlug}`} className="hover:text-foreground">
          {store.category}
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="text-foreground font-medium truncate max-w-[200px]">
          {store.name}
        </span>
      </nav>

      {/* Main Profile Component */}
      <StoreProfile store={store} similarStores={similarStores} />
    </div>
  );
}
