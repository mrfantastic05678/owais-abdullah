import { createHash, timingSafeEqual } from "crypto";

const digest = (value: string) => createHash("sha256").update(value).digest();

/**
 * Seeded stores were given the token "<slug>-token-2026". That pattern is in
 * the public repository, so it must never unlock an edit page again.
 */
export const isGuessableEditToken = (slug: string, token: string) => token === `${slug}-token-2026`;

export function isValidEditToken(
  slug: string,
  stored: string | null | undefined,
  given: string | null | undefined
): boolean {
  const expected = stored?.trim();
  const candidate = given?.trim();
  if (!expected || !candidate || isGuessableEditToken(slug, expected)) return false;
  return timingSafeEqual(digest(expected), digest(candidate));
}
