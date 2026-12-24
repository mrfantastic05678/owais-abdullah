import { db } from "@/lib/db";
import * as schema from "@/schema/directory";
import { sql } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";
import { parseTelemetry } from "@/lib/analytics-parser";
import { BlogSlugSchema } from "@/lib/blog-slug";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  if (checkRateLimit(`view:${getClientIp(req.headers)}`, 40, 60_000)) {
    return NextResponse.json({ error: "Too many requests" }, { status: 429 });
  }

  try {
    const body = await req.json();
    const parsedSlug = BlogSlugSchema.safeParse(body?.slug);
    if (!parsedSlug.success) {
      return NextResponse.json({ error: "Invalid slug" }, { status: 400 });
    }
    const slug = parsedSlug.data;

    const telemetry = parseTelemetry(req, body);

    // If Neon DB is available, perform atomic update in Neon
    if (db) {
      // 1. Count the view in one statement, so simultaneous views are not lost
      const [metrics] = await db
        .insert(schema.blogPostMetrics)
        .values({ slug, views: 1, likes: 0, dislikes: 0 })
        .onConflictDoUpdate({
          target: schema.blogPostMetrics.slug,
          set: { views: sql`${schema.blogPostMetrics.views} + 1`, updatedAt: new Date() },
        })
        .returning({ views: schema.blogPostMetrics.views });
      const currentViews = metrics.views;

      // 2. Insert high-speed telemetry event into Neon
      await db.insert(schema.siteAnalyticsEvents).values({
        eventType: "page_view",
        path: `/blog/${slug}`,
        country: telemetry.country || "Unknown",
        countryCode: telemetry.countryCode || "GL",
        city: telemetry.city || "Unknown",
        device: telemetry.device || "Desktop",
        browser: telemetry.browser || "Unknown",
        os: telemetry.os || "Unknown",
        referrerDomain: telemetry.referrerDomain || "Direct",
      });

      return NextResponse.json({
        success: true,
        slug,
        views: currentViews,
        source: "neon",
        telemetry: {
          country: telemetry.country,
          city: telemetry.city,
          device: telemetry.device,
          browser: telemetry.browser,
        },
      });
    }

    return NextResponse.json({ success: true, slug, views: 1, source: "fallback" });
  } catch (error) {
    console.error("Error logging post view in Neon:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
