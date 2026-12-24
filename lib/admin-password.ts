import crypto from "crypto";

const PREFIX = "scrypt";
const KEY_LENGTH = 64;

export const MIN_ADMIN_PASSWORD_LENGTH = 10;

function safeEqual(a: Buffer, b: Buffer): boolean {
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16);
  const hash = crypto.scryptSync(password, salt, KEY_LENGTH);
  return `${PREFIX}$${salt.toString("base64url")}$${hash.toString("base64url")}`;
}

/**
 * Checks a password against a stored credential. Credentials saved before
 * hashing was added (and the ADMIN_PASSWORD env var) are plain text and still work.
 */
export function verifyPassword(password: string, stored: string): boolean {
  if (!password || !stored) return false;

  const [prefix, salt, hash] = stored.split("$");
  if (prefix === PREFIX && salt && hash) {
    const expected = Buffer.from(hash, "base64url");
    const actual = crypto.scryptSync(password, Buffer.from(salt, "base64url"), KEY_LENGTH);
    return safeEqual(actual, expected);
  }

  const digest = (v: string) => crypto.createHash("sha256").update(v).digest();
  return safeEqual(digest(password), digest(stored));
}
