/**
 * Serializes structured data for a <script type="application/ld+json"> tag.
 * JSON.stringify leaves "<" alone, so a value containing "</script>" (a store
 * name typed by a visitor, a post title) would close the tag and run as HTML.
 */
export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
