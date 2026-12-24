import { NextRequest, NextResponse } from "next/server";
import { setStoredAdminPassword, verifyAdminToken } from "@/lib/admin-token";
import { MIN_ADMIN_PASSWORD_LENGTH } from "@/lib/admin-password";
import { startAdminSession } from "@/lib/admin-session";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  if (checkRateLimit(`admin-reset:${getClientIp(req.headers)}`, 8, 15 * 60_000)) {
    return NextResponse.json({ error: "Too many attempts. Please wait 15 minutes." }, { status: 429 });
  }

  try {
    const body = (await req.json().catch(() => ({}))) as Record<string, unknown>;
    const token = typeof body.token === "string" ? body.token.trim() : "";
    const newPassword = typeof body.newPassword === "string" ? body.newPassword.trim() : "";

    if (!token || !(await verifyAdminToken("reset", token))) {
      return NextResponse.json(
        { error: "This link is invalid or has expired. Please request a new one." },
        { status: 401 }
      );
    }
    if (newPassword.length < MIN_ADMIN_PASSWORD_LENGTH) {
      return NextResponse.json(
        { error: `Password must be at least ${MIN_ADMIN_PASSWORD_LENGTH} characters long.` },
        { status: 400 }
      );
    }

    await setStoredAdminPassword(newPassword);
    return startAdminSession(NextResponse.json({ success: true }));
  } catch (err) {
    console.error("[admin/reset-password] Failed:", err);
    return NextResponse.json({ error: "Could not update the password." }, { status: 500 });
  }
}
