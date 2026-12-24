import { NextRequest, NextResponse } from "next/server";
import { getAdminEmail, getStoredCredential, verifyAdminToken } from "@/lib/admin-token";
import { verifyPassword } from "@/lib/admin-password";
import { endAdminSession, isAdminRequest, startAdminSession } from "@/lib/admin-session";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";

const MAX_ATTEMPTS = 8;
const ATTEMPT_WINDOW_MS = 15 * 60_000;

const asText = (value: unknown) => (typeof value === "string" ? value.trim() : "");

// POST: sign in with email + password, or with the one-click token from the email link
export async function POST(req: NextRequest) {
  if (checkRateLimit(`admin-login:${getClientIp(req.headers)}`, MAX_ATTEMPTS, ATTEMPT_WINDOW_MS)) {
    return NextResponse.json(
      { error: "Too many sign-in attempts. Please wait 15 minutes and try again." },
      { status: 429 }
    );
  }

  try {
    const body = (await req.json().catch(() => ({}))) as Record<string, unknown>;
    const token = asText(body.token);

    if (token) {
      if (!(await verifyAdminToken("reset", token))) {
        return NextResponse.json(
          { error: "This link is invalid or has expired. Please request a new one." },
          { status: 401 }
        );
      }
      return startAdminSession(NextResponse.json({ success: true }));
    }

    const adminEmail = getAdminEmail();
    const emailMatches = !adminEmail || asText(body.email).toLowerCase() === adminEmail;
    const passwordMatches = verifyPassword(asText(body.password), await getStoredCredential());

    // One message for every failure, so it never confirms which part was right.
    if (!emailMatches || !passwordMatches) {
      return NextResponse.json({ error: "Incorrect email or password." }, { status: 401 });
    }
    return startAdminSession(NextResponse.json({ success: true }));
  } catch (err) {
    console.error("[admin/verify] Sign-in failed:", err);
    return NextResponse.json({ error: "Sign-in is unavailable right now." }, { status: 500 });
  }
}

// GET: is the current session still valid?
export async function GET(req: NextRequest) {
  const authenticated = await isAdminRequest(req);
  return NextResponse.json({ authenticated }, { status: authenticated ? 200 : 401 });
}

// DELETE: sign out
export async function DELETE() {
  return endAdminSession(NextResponse.json({ success: true }));
}
