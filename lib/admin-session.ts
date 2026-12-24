import { NextRequest, NextResponse } from "next/server";
import { createAdminToken, verifyAdminToken } from "@/lib/admin-token";

const SESSION_COOKIE = "admin_session";
/** The old cookie held the admin password itself, so clear it wherever we can. */
const LEGACY_COOKIE = "admin_auth_session";
const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;

const cookieOptions = {
  path: "/",
  httpOnly: true,
  sameSite: "strict",
  secure: process.env.NODE_ENV === "production",
} as const;

export async function startAdminSession(res: NextResponse): Promise<NextResponse> {
  res.cookies.set(SESSION_COOKIE, await createAdminToken("session", SESSION_TTL_MS), {
    ...cookieOptions,
    maxAge: SESSION_TTL_MS / 1000,
  });
  res.cookies.set(LEGACY_COOKIE, "", { path: "/", maxAge: 0 });
  return res;
}

export function endAdminSession(res: NextResponse): NextResponse {
  res.cookies.set(SESSION_COOKIE, "", { ...cookieOptions, maxAge: 0 });
  res.cookies.set(LEGACY_COOKIE, "", { path: "/", maxAge: 0 });
  return res;
}

export async function isAdminRequest(req: NextRequest): Promise<boolean> {
  const token = req.cookies.get(SESSION_COOKIE)?.value;
  if (!token) return false;
  try {
    return await verifyAdminToken("session", token);
  } catch (err) {
    console.error("[admin] Session check failed:", err);
    return false;
  }
}

/** Returns a 401 response to send back, or null when the caller is signed in. */
export async function requireAdmin(req: NextRequest): Promise<NextResponse | null> {
  if (await isAdminRequest(req)) return null;
  return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
}
