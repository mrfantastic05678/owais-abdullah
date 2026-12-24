import crypto from "crypto";
import { getDb } from "@/lib/db";
import { adminSettings } from "@/schema/directory";
import { eq } from "drizzle-orm";
import { hashPassword, MIN_ADMIN_PASSWORD_LENGTH } from "@/lib/admin-password";

type TokenPurpose = "session" | "reset";

interface TokenPayload {
  purpose: TokenPurpose;
  exp: number;
  nonce: string;
}

const PASSWORD_KEY = "admin_password";

export function getAdminEmail(): string | undefined {
  return process.env.ADMIN_EMAIL?.toLowerCase().trim() || undefined;
}

/**
 * The credential to check sign-ins against: the one saved in Neon if there is
 * one, otherwise the ADMIN_PASSWORD env var. A database error is thrown, not
 * swallowed, so an outage can never bring an old password back to life.
 */
export async function getStoredCredential(): Promise<string> {
  const db = getDb();
  if (db) {
    const [record] = await db
      .select({ value: adminSettings.value })
      .from(adminSettings)
      .where(eq(adminSettings.key, PASSWORD_KEY))
      .limit(1);
    const saved = record?.value?.trim();
    if (saved) return saved;
  }
  return (process.env.ADMIN_PASSWORD || process.env.ANALYTICS_PASSWORD || "").trim();
}

/** Saves a new admin password (hashed). Signs out every existing session. */
export async function setStoredAdminPassword(newPassword: string): Promise<void> {
  if (newPassword.length < MIN_ADMIN_PASSWORD_LENGTH) {
    throw new Error(`Password must be at least ${MIN_ADMIN_PASSWORD_LENGTH} characters long.`);
  }
  const db = getDb();
  if (!db) {
    throw new Error("No database is connected. Change ADMIN_PASSWORD in the environment instead.");
  }
  const value = hashPassword(newPassword);
  await db
    .insert(adminSettings)
    .values({ key: PASSWORD_KEY, value, updatedAt: new Date() })
    .onConflictDoUpdate({
      target: adminSettings.key,
      set: { value, updatedAt: new Date() },
    });
}

/**
 * The signing key mixes a server secret with the current credential, so
 * changing the password invalidates every session and unused reset link.
 */
function signingKey(purpose: TokenPurpose, credential: string): Buffer {
  const secret =
    process.env.ADMIN_SESSION_SECRET ||
    process.env.SANITY_REVALIDATE_SECRET ||
    process.env.RESEND_API_KEY;
  if (!secret) {
    throw new Error("Set ADMIN_SESSION_SECRET to enable admin sign-in.");
  }
  return crypto.createHmac("sha256", secret).update(`${purpose}:${credential}`).digest();
}

function sign(body: string, key: Buffer): Buffer {
  return crypto.createHmac("sha256", key).update(body).digest();
}

export async function createAdminToken(purpose: TokenPurpose, ttlMs: number): Promise<string> {
  const payload: TokenPayload = {
    purpose,
    exp: Date.now() + ttlMs,
    nonce: crypto.randomBytes(8).toString("hex"),
  };
  const body = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const key = signingKey(purpose, await getStoredCredential());
  return `${body}.${sign(body, key).toString("base64url")}`;
}

export async function verifyAdminToken(purpose: TokenPurpose, token: string): Promise<boolean> {
  const [body, signature] = token.split(".");
  if (!body || !signature) return false;

  const credential = await getStoredCredential();
  if (!credential) return false;

  const actual = Buffer.from(signature, "base64url");
  const expected = sign(body, signingKey(purpose, credential));
  if (actual.length !== expected.length || !crypto.timingSafeEqual(actual, expected)) return false;

  try {
    const payload = JSON.parse(Buffer.from(body, "base64url").toString("utf-8")) as TokenPayload;
    return payload.purpose === purpose && Date.now() < payload.exp;
  } catch {
    return false;
  }
}
