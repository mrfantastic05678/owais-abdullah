import { serializeJsonLd } from "@/lib/json-ld";

/** Renders structured data. Always use this rather than a hand-written script tag. */
export function JsonLd({ data }: { data: unknown }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: serializeJsonLd(data) }}
    />
  );
}
