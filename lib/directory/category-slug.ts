/** Turns a category name into its URL slug: "Home & Living" becomes "home-living". */
export function categorySlug(name: string): string {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
}
