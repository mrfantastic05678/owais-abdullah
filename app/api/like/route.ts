import { db } from "@/lib/db";
import { blogPostMetrics } from "@/schema/directory";
import { eq, sql } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { BlogSlugSchema } from "@/lib/blog-slug";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";

const LikeSchema = z.object({
  slug: BlogSlugSchema,
  action: z.enum(["like", "unlike", "dislike", "undislike"]),
});

// POST: Record a reaction. The database does the arithmetic, so two visitors
// reacting at the same moment are both counted.
export async function POST(req: NextRequest) {
  if (checkRateLimit(`like:${getClientIp(req.headers)}`, 20, 60_000)) {
    return NextResponse.json({ error: "Too many requests" }, { status: 429 });
  }

  const parsed = LikeSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid slug or action" }, { status: 400 });
  }
  if (!db) {
    return NextResponse.json({ likes: 0, dislikes: 0, error: "Database not connected" });
  }

  const { slug, action } = parsed.data;
  const isLike = action === "like" || action === "unlike";
  const change = action === "like" || action === "dislike" ? 1 : -1;
  const column = isLike ? blogPostMetrics.likes : blogPostMetrics.dislikes;
  const nextCount = sql`greatest(0, ${column} + ${change})`;

  try {
    const [metrics] = await db
      .insert(blogPostMetrics)
      .values({
        slug,
        views: 1,
        likes: action === "like" ? 1 : 0,
        dislikes: action === "dislike" ? 1 : 0,
      })
      .onConflictDoUpdate({
        target: blogPostMetrics.slug,
        set: { ...(isLike ? { likes: nextCount } : { dislikes: nextCount }), updatedAt: new Date() },
      })
      .returning({ likes: blogPostMetrics.likes, dislikes: blogPostMetrics.dislikes });

    return NextResponse.json({ success: true, ...metrics, action, source: "neon" });
  } catch (error) {
    console.error("Error updating likes/dislikes in Neon:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

// GET: Fetch current counts from Neon
export async function GET(req: NextRequest) {
  const slug = req.nextUrl.searchParams.get("slug");
  if (!slug) {
    return NextResponse.json({ error: "Missing slug" }, { status: 400 });
  }
  if (!db) return NextResponse.json({ likes: 0, dislikes: 0, views: 0 });

  try {
    const [existing] = await db
      .select()
      .from(blogPostMetrics)
      .where(eq(blogPostMetrics.slug, slug))
      .limit(1);

    return NextResponse.json({
      likes: existing?.likes ?? 0,
      dislikes: existing?.dislikes ?? 0,
      views: existing?.views ?? 0,
    });
  } catch (error) {
    console.error("Error reading post metrics from Neon:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
