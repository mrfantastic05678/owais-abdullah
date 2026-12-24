import { db } from "@/lib/db";
import { blogComments } from "@/schema/directory";
import { and, asc, eq } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { toPublicHttpUrl } from "@/lib/safe-url";

export const dynamic = "force-dynamic";

/** Never add authorEmail: this response is public. */
const publicColumns = {
  id: blogComments.id,
  parentId: blogComments.parentId,
  authorName: blogComments.authorName,
  authorWebsite: blogComments.authorWebsite,
  content: blogComments.content,
  isAdmin: blogComments.isAdmin,
  createdAt: blogComments.createdAt,
};

const CommentSchema = z.object({
  postSlug: z.string().trim().min(1).max(255),
  parentId: z.number().int().positive().nullish(),
  authorName: z.string().trim().min(1, "Please enter your name.").max(80, "Please shorten your name."),
  authorEmail: z.email("Please enter a valid email address.").max(254),
  authorWebsite: z.string().trim().max(500).optional(),
  content: z
    .string()
    .trim()
    .min(2, "Please write a comment.")
    .max(3000, "Please keep your comment under 3,000 characters."),
});

// GET: approved comments for a post, with replies nested under their parent
export async function GET(req: NextRequest) {
  const slug = req.nextUrl.searchParams.get("slug");
  if (!slug) {
    return NextResponse.json({ error: "Missing slug parameter" }, { status: 400 });
  }
  if (!db) return NextResponse.json({ comments: [], totalCount: 0 });

  try {
    const all = await db
      .select(publicColumns)
      .from(blogComments)
      .where(and(eq(blogComments.postSlug, slug), eq(blogComments.status, "approved")))
      .orderBy(asc(blogComments.createdAt));

    const comments = all
      .filter((c) => !c.parentId)
      .map((parent) => ({ ...parent, replies: all.filter((r) => r.parentId === parent.id) }));

    return NextResponse.json({ comments, totalCount: all.length });
  } catch (error) {
    console.error("[comments] Could not load comments:", error);
    return NextResponse.json({ error: "Failed to load comments" }, { status: 500 });
  }
}

// POST: a visitor's comment. It waits for approval in /admin/comments.
export async function POST(req: NextRequest) {
  if (checkRateLimit(`comment:${getClientIp(req.headers)}`, 4, 10 * 60_000)) {
    return NextResponse.json(
      { error: "You're commenting very quickly. Please try again in a few minutes." },
      { status: 429 }
    );
  }

  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  if (body?._honeypot) return NextResponse.json({ success: true });

  const parsed = CommentSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Please check your comment." },
      { status: 422 }
    );
  }
  if (!db) {
    return NextResponse.json({ error: "Comments are unavailable right now." }, { status: 503 });
  }

  const { postSlug, parentId, authorName, authorEmail, authorWebsite, content } = parsed.data;
  const website = authorWebsite ? toPublicHttpUrl(authorWebsite) : null;
  if (authorWebsite && !website) {
    return NextResponse.json(
      { error: "Please enter a full website link, starting with https://" },
      { status: 422 }
    );
  }

  try {
    await db.insert(blogComments).values({
      postSlug,
      parentId: parentId ?? null,
      authorName,
      authorEmail,
      authorWebsite: website,
      content,
      isAdmin: false,
      status: "pending",
    });
    return NextResponse.json({
      success: true,
      message: "Thank you! Your comment will appear here once it's approved.",
    });
  } catch (error) {
    console.error("[comments] Could not save comment:", error);
    return NextResponse.json({ error: "Failed to save your comment" }, { status: 500 });
  }
}
