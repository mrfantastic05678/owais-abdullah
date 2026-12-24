import { db } from "@/lib/db";
import * as schema from "@/schema/directory";
import { eq, and, desc, isNull, ne, or, type SQL } from "drizzle-orm";
import seedData from "@/data/seed_stores.json";
import { PENDING_TIER, publicStoreColumns, type PublicStore } from "@/lib/directory/public-store";
import { isValidEditToken } from "@/lib/directory/edit-token";

const stores = schema.directoryStores;

/** Seed stores, used only when no database is configured or it can't be reached. */
function getSeedStores(): PublicStore[] {
  return seedData.stores
    .map((s, index) => ({ ...s, id: index + 1 }))
    .sort((a, b) => (b.api_score || 0) - (a.api_score || 0))
    .map((s) => ({
      id: s.id,
      name: s.name,
      slug: s.slug,
      website: s.website,
      category: s.category,
      city: s.city,
      platform: s.platform,
      description: s.description,
      logoUrl: s.logo_url,
      productCount: s.product_count,
      tier: s.tier,
      isClaimed: s.is_claimed || false,
      instagramUrl: s.instagram_url,
      facebookUrl: s.facebook_url,
      tiktokUrl: null,
      youtubeUrl: null,
      linkedinUrl: null,
      twitterUrl: null,
      themeColor: "#3D7BFF",
      bannerPattern: "gradient",
      coverUrl: null,
      coverMobileUrl: null,
      tagline: null,
      highlights: [],
      updatedAt: null,
    }));
}

const fallbackCategories: schema.DirectoryCategory[] = [
  {
    id: 1,
    name: "Fashion",
    slug: "fashion",
    description: "Clothing, apparel, footwear, accessories, and jewelry",
    storeCount: 25,
    metaTitle: "Best Fashion E-commerce Stores in Pakistan | Owais Abdullah",
    metaDescription: "Discover top Pakistani fashion brands, eastern pret, luxury couture, and streetwear online stores.",
  },
  {
    id: 2,
    name: "Beauty",
    slug: "beauty",
    description: "Skincare, cosmetics, herbal wellness, and fragrances",
    storeCount: 15,
    metaTitle: "Best Beauty & Skincare E-commerce Stores in Pakistan | Owais Abdullah",
    metaDescription: "Find Pakistani organic skincare, cosmetics, botanical beauty, and fragrance brands.",
  },
  {
    id: 3,
    name: "Home & Living",
    slug: "home-living",
    description: "Home decor, lighting, ceramics, handcrafted textiles, and furniture",
    storeCount: 10,
    metaTitle: "Best Home & Living Stores in Pakistan | Owais Abdullah",
    metaDescription: "Discover Pakistani artisanal home decor, ceramic pottery, bed linen, and handcrafted rugs.",
  },
];

const fallbackCities: schema.DirectoryCity[] = [
  {
    id: 1,
    name: "Karachi",
    slug: "karachi",
    storeCount: 20,
    metaTitle: "E-commerce Stores in Karachi, Pakistan | Store Directory",
    metaDescription: "Browse online stores and verified direct-to-consumer brands based in Karachi.",
  },
  {
    id: 2,
    name: "Lahore",
    slug: "lahore",
    storeCount: 18,
    metaTitle: "E-commerce Stores in Lahore, Pakistan | Store Directory",
    metaDescription: "Browse online stores and verified direct-to-consumer brands based in Lahore.",
  },
  {
    id: 3,
    name: "Islamabad",
    slug: "islamabad",
    storeCount: 8,
    metaTitle: "E-commerce Stores in Islamabad, Pakistan | Store Directory",
    metaDescription: "Browse online stores and verified direct-to-consumer brands based in Islamabad.",
  },
  {
    id: 4,
    name: "Faisalabad",
    slug: "faisalabad",
    storeCount: 2,
    metaTitle: "E-commerce Stores in Faisalabad, Pakistan | Store Directory",
    metaDescription: "Browse online stores and textile powerhouses based in Faisalabad.",
  },
  {
    id: 5,
    name: "Rawalpindi",
    slug: "rawalpindi",
    storeCount: 2,
    metaTitle: "E-commerce Stores in Rawalpindi, Pakistan | Store Directory",
    metaDescription: "Browse online stores and artisan labels based in Rawalpindi.",
  },
  {
    id: 6,
    name: "Peshawar",
    slug: "peshawar",
    storeCount: 1,
    metaTitle: "E-commerce Stores in Peshawar, Pakistan | Store Directory",
    metaDescription: "Browse handcrafted leather and tribal jewelry stores based in Peshawar.",
  },
];

export async function getCategories(): Promise<schema.DirectoryCategory[]> {
  if (!db) return fallbackCategories;
  try {
    const cats = await db.select().from(schema.directoryCategories).orderBy(desc(schema.directoryCategories.storeCount));
    return cats.length > 0 ? cats : fallbackCategories;
  } catch {
    return fallbackCategories;
  }
}

export async function getCategoryBySlug(slug: string): Promise<schema.DirectoryCategory | null> {
  const normalizedSlug = slug.toLowerCase();
  if (!db) {
    return fallbackCategories.find((c) => c.slug === normalizedSlug) || null;
  }
  try {
    const [cat] = await db
      .select()
      .from(schema.directoryCategories)
      .where(eq(schema.directoryCategories.slug, normalizedSlug))
      .limit(1);
    return cat || fallbackCategories.find((c) => c.slug === normalizedSlug) || null;
  } catch {
    return fallbackCategories.find((c) => c.slug === normalizedSlug) || null;
  }
}

export async function getCities(): Promise<schema.DirectoryCity[]> {
  if (!db) return fallbackCities;
  try {
    const cities = await db.select().from(schema.directoryCities).orderBy(desc(schema.directoryCities.storeCount));
    return cities.length > 0 ? cities : fallbackCities;
  } catch {
    return fallbackCities;
  }
}

export async function getCityBySlug(slug: string): Promise<schema.DirectoryCity | null> {
  const normalizedSlug = slug.toLowerCase();
  if (!db) {
    return fallbackCities.find((c) => c.slug === normalizedSlug) || null;
  }
  try {
    const [city] = await db
      .select()
      .from(schema.directoryCities)
      .where(eq(schema.directoryCities.slug, normalizedSlug))
      .limit(1);
    return city || fallbackCities.find((c) => c.slug === normalizedSlug) || null;
  } catch {
    return fallbackCities.find((c) => c.slug === normalizedSlug) || null;
  }
}

/** Submissions stay hidden until an admin approves them. */
const isListed = or(isNull(stores.tier), ne(stores.tier, PENDING_TIER));

const sameText = (a: string, b: string) => a.toLowerCase() === b.toLowerCase();

/**
 * Listed stores matching a condition, best first. Falls back to filtered seed
 * data when there is no database.
 */
async function listStores(
  where: SQL | undefined,
  matchesSeed: (store: PublicStore) => boolean,
  limit?: number
): Promise<PublicStore[]> {
  const fromSeed = () => getSeedStores().filter(matchesSeed).slice(0, limit);
  if (!db) return fromSeed();
  try {
    const query = db
      .select(publicStoreColumns)
      .from(stores)
      .where(and(isListed, where))
      .orderBy(desc(stores.apiScore));
    return await (limit ? query.limit(limit) : query);
  } catch (error) {
    console.error("[directory] Could not load stores:", error);
    return fromSeed();
  }
}

export async function getFeaturedStores(limit = 6): Promise<PublicStore[]> {
  return listStores(eq(stores.tier, "gold"), (s) => s.tier === "gold", limit);
}

export async function getStoresByCategory(
  categoryNameOrSlug: string,
  cityFilter?: string
): Promise<PublicStore[]> {
  const category =
    fallbackCategories.find(
      (c) => sameText(c.slug, categoryNameOrSlug) || sameText(c.name, categoryNameOrSlug)
    )?.name ?? categoryNameOrSlug;

  return listStores(
    and(eq(stores.category, category), cityFilter ? eq(stores.city, cityFilter) : undefined),
    (s) => sameText(s.category, category) && (!cityFilter || sameText(s.city, cityFilter))
  );
}

export async function getStoresByCity(
  cityNameOrSlug: string,
  categoryFilter?: string
): Promise<PublicStore[]> {
  const city =
    fallbackCities.find((c) => sameText(c.slug, cityNameOrSlug) || sameText(c.name, cityNameOrSlug))
      ?.name ?? cityNameOrSlug;

  return listStores(
    and(eq(stores.city, city), categoryFilter ? eq(stores.category, categoryFilter) : undefined),
    (s) => sameText(s.city, city) && (!categoryFilter || sameText(s.category, categoryFilter))
  );
}

export async function getStoreBySlug(slug: string): Promise<PublicStore | null> {
  const normalizedSlug = slug.toLowerCase();
  const [store] = await listStores(
    eq(stores.slug, normalizedSlug),
    (s) => s.slug === normalizedSlug,
    1
  );
  return store ?? null;
}

export async function getSimilarStores(
  category: string,
  currentStoreId: number,
  limit = 3
): Promise<PublicStore[]> {
  return listStores(
    and(eq(stores.category, category), ne(stores.id, currentStoreId)),
    (s) => sameText(s.category, category) && s.id !== currentStoreId,
    limit
  );
}

export async function getUnclaimedStores(): Promise<{ id: number; name: string; slug: string }[]> {
  const unclaimed = await listStores(eq(stores.isClaimed, false), (s) => !s.isClaimed);
  return unclaimed
    .map(({ id, name, slug }) => ({ id, name, slug }))
    .sort((a, b) => a.name.localeCompare(b.name));
}

/** Every listed store with its last real change, for static params and the sitemap. */
export async function getListedStoreSlugs(): Promise<{ slug: string; updatedAt: Date | null }[]> {
  const listed = await listStores(undefined, () => true);
  return listed.map(({ slug, updatedAt }) => ({ slug, updatedAt }));
}

/** The store behind an owner's private edit link, or null if the token is wrong. */
export async function getStoreForOwner(slug: string, token: string | undefined): Promise<PublicStore | null> {
  if (!db || !token) return null;
  const [row] = await db
    .select({ ...publicStoreColumns, editToken: stores.editToken })
    .from(stores)
    .where(eq(stores.slug, slug.toLowerCase()))
    .limit(1);
  if (!row) return null;
  const { editToken, ...store } = row;
  return isValidEditToken(store.slug, editToken, token) ? store : null;
}
