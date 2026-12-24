import { NextResponse } from "next/server";

export const dynamic = "force-static";
export const revalidate = 86400;

export async function GET() {
  const baseUrl = "https://owaisabdullah.dev";

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <sitemap>
    <loc>${baseUrl}/sitemap/pages.xml</loc>
  </sitemap>
  <sitemap>
    <loc>${baseUrl}/sitemap/blogs.xml</loc>
  </sitemap>
  <sitemap>
    <loc>${baseUrl}/sitemap/stores.xml</loc>
  </sitemap>
  <sitemap>
    <loc>${baseUrl}/sitemap/stack.xml</loc>
  </sitemap>
</sitemapindex>`;

  return new NextResponse(xml, {
    status: 200,
    headers: {
      "Content-Type": "application/xml",
      "Cache-Control": "public, max-age=86400, stale-while-revalidate=86400",
    },
  });
}
