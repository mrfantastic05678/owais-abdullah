import { directoryStores, type DirectoryStore } from "@/schema/directory";

/**
 * The only store columns that may reach the browser. Everything a page passes
 * to a client component is serialized into the HTML, whether it is shown or
 * not, so owner contacts, internal notes and edit tokens must never be here.
 */
export const publicStoreColumns = {
  id: directoryStores.id,
  name: directoryStores.name,
  slug: directoryStores.slug,
  website: directoryStores.website,
  category: directoryStores.category,
  city: directoryStores.city,
  platform: directoryStores.platform,
  description: directoryStores.description,
  logoUrl: directoryStores.logoUrl,
  productCount: directoryStores.productCount,
  tier: directoryStores.tier,
  isClaimed: directoryStores.isClaimed,
  instagramUrl: directoryStores.instagramUrl,
  facebookUrl: directoryStores.facebookUrl,
  tiktokUrl: directoryStores.tiktokUrl,
  youtubeUrl: directoryStores.youtubeUrl,
  linkedinUrl: directoryStores.linkedinUrl,
  twitterUrl: directoryStores.twitterUrl,
  themeColor: directoryStores.themeColor,
  bannerPattern: directoryStores.bannerPattern,
  coverUrl: directoryStores.coverUrl,
  coverMobileUrl: directoryStores.coverMobileUrl,
  tagline: directoryStores.tagline,
  highlights: directoryStores.highlights,
  updatedAt: directoryStores.updatedAt,
} as const;

export type PublicStore = Pick<DirectoryStore, keyof typeof publicStoreColumns>;

/** Tier given to a visitor's submission until an admin approves it. */
export const PENDING_TIER = "pending_review";
