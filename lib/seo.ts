const BRAND = "Owais Abdullah";

/** Roughly what Google shows before cutting a result off. */
const MAX_TITLE_LENGTH = 65;
const MAX_DESCRIPTION_LENGTH = 155;

export const DEFAULT_OG_IMAGE = {
  url: "/assets/owais-abdullah-og.jpg",
  width: 1200,
  height: 630,
  alt: "Owais Abdullah: AI agents and full-stack apps for service businesses and e-commerce brands",
};

/**
 * A title that fits in search results. Give it versions from most to least
 * detailed: the first one that fits is used, with the brand added if there is
 * room. It is "absolute" so a layout's title template can't add the brand twice.
 */
export function pageTitle(...versions: [string, ...string[]]): { absolute: string } {
  for (const version of versions) {
    const branded = `${version} | ${BRAND}`;
    if (branded.length <= MAX_TITLE_LENGTH) return { absolute: branded };
    if (version.length <= MAX_TITLE_LENGTH) return { absolute: version };
  }
  return { absolute: versions[versions.length - 1] };
}

/** Shortens a description at a word boundary. */
export function metaDescription(text: string, maxLength = MAX_DESCRIPTION_LENGTH): string {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= maxLength) return clean;
  const cut = clean.slice(0, maxLength - 1);
  const lastSpace = cut.lastIndexOf(" ");
  return `${cut.slice(0, lastSpace > 0 ? lastSpace : undefined).replace(/[\s,;:.\-]+$/, "")}…`;
}
